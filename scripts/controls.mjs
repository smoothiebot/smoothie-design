// Top-level controls only. Geometry and pixel differences are review cues.
import {PNG} from 'pngjs'
import {luminance,ratio} from './contrast.mjs'

export function controlSnapshot(){
  const controls=[],issues=[],active=document.activeElement
  const add=(code,key,evidence,tryNext)=>{
    if(!issues.some(i=>i.code===code))issues.push({level:'review',code,location:key,evidence,tryNext})
  }
  const rect=r=>({x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height})
  const targets='button,a[href],input,select,textarea,summary,[role=button],[role=tab],[role=switch],[tabindex]'
  for(const el of document.querySelectorAll(targets)){
    if(controls.length>=500)break
    if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true})||el.matches(':disabled,[inert] *'))continue
    const r=el.getBoundingClientRect()
    if(r.width<1||r.height<1)continue
    const s=getComputedStyle(el)
    const key=el.id?'#'+CSS.escape(el.id):el.localName+' (control '+(controls.length+1)+')'
    const box=rect(r)
    // A bare :hover can omit buttons on pages in quirks mode.
    const focused=el===active,hover=el.matches(':not(:root):hover')
    const info={key,...box,focused,hover}
    controls.push(info)
    if(focused){
      const outline=s.outlineStyle==='none'?0:Math.max(0,parseFloat(s.outlineWidth)+parseFloat(s.outlineOffset))
      const clips=(top,left,right,bottom)=>r.left-outline<left-.5||r.right+outline>right+.5||
        r.top-outline<top-.5||r.bottom+outline>bottom+.5
      let clipped=clips(0,0,innerWidth,innerHeight)
      for(let a=el.parentElement;a&&!clipped&&a!==document.documentElement;a=a.parentElement){
        const p=getComputedStyle(a),b=a.getBoundingClientRect()
        const x=p.overflowX!=='visible',y=p.overflowY!=='visible'
        clipped=clips(y?b.top+a.clientTop:-Infinity,x?b.left+a.clientLeft:-Infinity,
          x?b.left+a.clientLeft+a.clientWidth:Infinity,y?b.top+a.clientTop+a.clientHeight:Infinity)
      }
      info.clipped=clipped
      info.covered=!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    }
    if(Math.min(box.w,box.h)<24&&s.display!=='inline'&&el.tabIndex>=0)
      add('small-control',key,box.w.toFixed(1)+' × '+box.h.toFixed(1)+' CSS px','Check the hit area, label and distance to neighboring controls. Small symbols can sit in larger targets.')
    if(!el.matches('button,[role=button],a[href],[role=tab]'))continue
    const icons=el.querySelectorAll('svg')
    if(icons.length!==1)continue
    const svg=icons[0],m=svg.getScreenCTM()
    if(!m||m.b||m.c||m.a<=0||m.d<=0)continue
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
    const labels=[]
    for(let n=walker.nextNode();n;n=walker.nextNode()){
      if(!n.data.trim()||n.parentElement.closest('svg'))continue
      const range=document.createRange()
      range.selectNodeContents(n)
      if(range.getClientRects().length===1&&range.getBoundingClientRect().height>3)
        labels.push({rect:range.getBoundingClientRect(),font:parseFloat(getComputedStyle(n.parentElement).fontSize)})
    }
    if(labels.length!==1)continue
    const {rect:t,font}=labels[0]
    const b=svg.getBBox(),h=b.height*m.d,w=b.width*m.a
    const left=b.x*m.a+m.e,top=b.y*m.d+m.f
    if(!w||!h||top>t.bottom||top+h<t.top)continue
    const offset=top+h/2-(t.top+t.height/2)
    const metrics='Graphic '+w.toFixed(1)+' × '+h.toFixed(1)+'px, label '+font+'px, vertical offset '+offset.toFixed(1)+'px'
    if(Math.abs(offset)>Math.max(2,font*.18)||Math.max(w,h)<font*.6||Math.max(w,h)>font*1.65)
      add('icon-alignment',key,metrics,'Compare the drawn shape with the letters at normal size. Check the viewBox, weight and optical center.')
    const gap=Math.max(t.left-left-w,left-t.right)
    if(gap<0||gap>font*1.5||s.justifyContent==='space-between')continue
    const l=Math.min(left,t.left)-r.left,rr=r.right-Math.max(left+w,t.right)
    if(Math.abs(l-rr)>Math.max(3,font*.2)&&Math.max(l,rr)<font*3)
      add('optical-padding',key,'Approximate visible left and right insets '+l.toFixed(1)+' / '+rr.toFixed(1)+'px',
        'Check empty space inside the icon and the gap to the label. Adjust the relevant inline edge without shrinking the target.')
  }
  return {controls,issues,scrollX,scrollY}
}

// Compare the same coordinates before and after a real keyboard move. A strong
// change can also be animation or hover, so absence of a note is not a pass.
export function reviewTransition(before,after,step,previous,current){
  const [op,key]=step
  const tab=op==='key'&&['Tab','Shift+Tab'].includes(key)
  if(!tab&&!['hover','click','activate'].includes(op))return []
  const notes=[]
  const add=(code,location,evidence,tryNext)=>notes.push({code,location,evidence,tryNext,level:'review'})
  const same=(a,b)=>a&&b&&['x','y','w','h'].every(k=>Math.abs(a[k]-b[k])<=1)
  const old=new Map(before.controls.map(a=>[a.key,a]))
  const shifted=after.controls.filter(b=>{
    const a=old.get(b.key)
    return a&&!same(a,b)&&(b.focused||b.hover||a.focused||a.hover)
  })
  const primary=op==='hover'?'hover':'focused'
  shifted.sort((a,b)=>Number(b[primary])-Number(a[primary]))
  for(const b of shifted){
    add('control-shift',b.key,'Control moved or resized after '+(tab?key:op),
      'Inspect the state change. Reserve space for borders, activity indicators and changing labels.')
  }
  if(!tab)return notes
  const target=after.controls.find(c=>c.focused)
  const check='Inspect the keyboard path, focus indicator, scroll position and overlapping layers.'
  if(!target){
    add('focus-path','document','No visible top-level control found after '+key,check)
    return notes
  }
  const {x,y,w,h,clipped,covered}=target
  if(clipped||covered)add('focus-obscured',target.key,clipped?'Focus or outline may be clipped':'Focus center may be covered',check)
  const earlier=old.get(target.key)
  if(!same(earlier,target)||earlier.focused||before.scrollX!==after.scrollX||before.scrollY!==after.scrollY){
    add('focus-review',target.key,'Focus, geometry or scroll prevented a stable comparison',check)
    return notes
  }
  if(!previous||!current)return notes
  if([previous,current].some(buf=>buf.readUInt32BE(16)*buf.readUInt32BE(20)>16777216)){
    add('focus-review',target.key,'Large full-page capture, inspect focus manually',check)
    return notes
  }
  const a=PNG.sync.read(previous),b=PNG.sync.read(current)
  if(a.width!==b.width||a.height!==b.height){
    add('focus-review',target.key,'Page size changed during keyboard navigation',check)
    return notes
  }
  let changed=0
  for(let row=Math.max(0,Math.floor(y)-8);row<Math.min(y+h+8,b.height);row++){
    for(let col=Math.max(0,Math.floor(x)-8);col<Math.min(x+w+8,b.width);col++){
      const i=4*(row*b.width+col)
      if(ratio(luminance(a.data.subarray(i,i+3)),luminance(b.data.subarray(i,i+3)))>=3)changed++
    }
  }
  if(changed<Math.min(100,w+h))add('focus-appearance',target.key,
    changed+' pixels changed by at least 3:1 near the focused control',
    'Compare the two captures. Check for a clear :focus-visible treatment on the actual surface, including selected and hovered states.')
  return notes
}

// Keep actual node identity outside the page's global scope. A replacement with
// the same id or a document navigation cannot prove that a target stayed put.
export async function watchControls(page,selectors){
  const start=await page.evaluateHandle(list=>list.map(selector=>{
    const matches=document.querySelectorAll(selector)
    return matches.length===1?matches[0]:null
  }),selectors)
  const measure=async()=>{
    try{
      return await page.evaluate(({list,original})=>{
        const viewport=[innerWidth,innerHeight,scrollX,scrollY]
        const targets=list.map((selector,index)=>{
          const nodes=document.querySelectorAll(selector),el=nodes[0]
          if(nodes.length!==1)return {reason:nodes.length?'ambiguous':'missing'}
          if(original[index]!==el)return {reason:'replaced'}
          const {x,y,width,height}=el.getBoundingClientRect()
          if(!width||!height||!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))return {reason:'hidden'}
          return {box:[x,y,width,height]}
        })
        return {viewport,targets}
      },{list:selectors,original:start})
    }catch(error){
      if(!/context was destroyed|different context|context they were created|cannot find context|object with given id/i.test(error.message))throw error
      return {targets:selectors.map(()=>({reason:'document changed'}))}
    }
  }
  const before=await measure(),samples=[]
  return {
    async sample(phase,origin){
      const from=Math.round(performance.now()-origin)
      samples.push({phase,from,...await measure(),to:Math.round(performance.now()-origin)})
    },
    async finish(origin){
      try{await this.sample('settled',origin)}finally{await start.dispose()}
      const issues=[]
      for(const [i,location] of selectors.entries()){
        const anchor=before.targets[i]
        let peak=0,when,uncertain
        for(const sample of samples){
          const target=sample.targets[i]
          const reason=anchor.reason||target.reason||
            (sample.viewport.some((v,j)=>v!==before.viewport[j])?'scroll or viewport changed':null)
          if(reason){uncertain??=reason;continue}
          const delta=Math.max(...target.box.map((v,j)=>Math.abs(v-anchor.box[j])))
          if(delta>peak){peak=delta;when=sample.from}
        }
        if(peak>1)issues.push({level:'review',location,code:'neighbor-shift',
          evidence:'Largest change in x, y, width or height was '+peak.toFixed(2)+' CSS px at '+when+' ms',
          tryNext:'Inspect the adjacent target during feedback. Reserve room for the longest state.'})
        if(uncertain)issues.push({level:'review',location,code:'neighbor-inconclusive',
          evidence:'No reliable comparison for at least one sample ('+uncertain+')',
          tryNext:'Use one visible, persistent element and hold viewport and scroll position constant.'})
      }
      return {selectors,before,samples,issues}
    }
  }
}
