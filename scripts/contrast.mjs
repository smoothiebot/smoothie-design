import {PNG} from 'pngjs'

const channel=n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4
export function luminance([r,g,b]){
  return .2126*channel(r/255)+.7152*channel(g/255)+.0722*channel(b/255)
}
export function ratio(a,b){return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}

// Limit sampling to the glyphs. A transparent text highlight preserves layout,
// backgrounds, icons and shadows elsewhere in the screenshot. The foreground
// comes from computed CSS to avoid measuring partially covered edge pixels.
function maskText({selectors,key,viewport}){
  const skipped=[],probes=[],ranges=[]
  if(!window.Highlight||!CSS.highlights)return {skipped:selectors,probes}
  for(const selector of selectors){
    let el
    try {el=document.querySelector(selector)} catch {}
    if(!el || !(el instanceof HTMLElement)||el.matches(':disabled,[aria-disabled=true]')){
      skipped.push(selector);continue
    }
    const style=getComputedStyle(el)
    const m=style.color.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
    let unsafe=!m || style.textShadow!=='none'||style.webkitTextFillColor!==style.color ||
      style.backgroundClip==='text'||el.closest('[contenteditable],canvas,video')
    for(let a=el;a&&!unsafe;a=a.parentElement){
      const s=getComputedStyle(a)
      unsafe=s.opacity!=='1'||s.mixBlendMode!=='normal'||s.filter!=='none'||
        s.transform!=='none'||(!viewport&&['fixed','sticky'].includes(s.position))||s.animationName!=='none'
    }
    const text=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim())
    if(unsafe||!text.length){skipped.push(selector);continue}
    const rects=[],dx=viewport?0:scrollX,dy=viewport?0:scrollY
    const bounds=el.getBoundingClientRect()
    if(viewport&&(bounds.left<0||bounds.top<0||bounds.right>innerWidth||bounds.bottom>innerHeight)){
      skipped.push(selector);continue
    }
    for(const n of text){
      const r=document.createRange()
      r.selectNodeContents(n)
      ranges.push(r)
      for(const box of r.getClientRects())if(box.width&&box.height)
        rects.push([box.left+dx,box.top+dy,box.right+dx,box.bottom+dy])
    }
    const px=parseFloat(style.fontSize)
    const large=px>=24||(px>=14*96/72&&Number(style.fontWeight)>=700)
    probes.push({selector,fg:m.slice(1).map(Number),threshold:large?3:4.5,rects})
  }
  if(ranges.length){
    const sheet=document.createElement('style')
    sheet.id=key
    sheet.textContent='::highlight('+key+'){ color:transparent; text-shadow:none }'
    document.head.appendChild(sheet)
    CSS.highlights.set(key,new Highlight(...ranges))
  }
  return {skipped,probes}
}

function measure({selector,fg,threshold,rects},normal,masked){
  const {width,height}=normal
  let min=Infinity,count=0,unexpected=0
  const lum=luminance(fg)
  for(const [x,y,r,b] of rects){
    for(let j=Math.max(0,Math.floor(y));j<Math.min(height,b);j++){
      for(let i=Math.max(0,Math.floor(x));i<Math.min(width,r);i++){
        const k=(j*width+i)*4
        const paper=masked.data.subarray(k,k+3),ink=normal.data.subarray(k,k+3)
        if(Math.max(...fg.map((_,c)=>Math.abs(ink[c]-paper[c])))<4)continue
        // A moving layer or a different overlapping element is inconclusive.
        if(fg.some((v,c)=>ink[c]>Math.max(v,paper[c])+3 || ink[c]<Math.min(v,paper[c])-3)){
          unexpected++;continue
        }
        min=Math.min(min,ratio(lum,luminance(paper)))
        count++
      }
    }
  }
  const reliable=count>=8&&unexpected<=count*.02
  return {selector,threshold,samples:count,minimum:count?min:null,
    status:!reliable?'review':min<threshold?'low':'sampled'}
}

export async function contrast(page,baseline,targets){
  const rows=[],selectors=[]
  for(const target of targets){
    if(target.length===1&&typeof target[0]==='string'&&selectors.length<80)selectors.push(target[0])
    else rows.push({selector:target.join(' '),status:'review'})
  }
  if(!selectors.length)return rows
  // Full-page capture can move fixed layers relative to document coordinates.
  // For those elements, take a separate pair in viewport coordinates.
  const pinned=await page.evaluate(items=>items.filter(selector=>{
    try{
      for(let el=document.querySelector(selector);el;el=el.parentElement)
        if(['fixed','sticky'].includes(getComputedStyle(el).position))return true
    }catch{}
    return false
  }),selectors)
  if(pinned.length){
    const screen=await page.screenshot()
    rows.push(...await sample(page,screen,pinned,true))
  }
  const normal=selectors.filter(s=>!pinned.includes(s))
  if(!normal.length)return rows
  const size=await page.evaluate(()=>document.documentElement.scrollHeight*document.documentElement.scrollWidth)
  if(size>15_000_000)return [...rows,...normal.map(selector=>({selector,status:'review'}))]
  return [...rows,...await sample(page,baseline,normal,false)]
}

async function sample(page,baseline,selectors,viewport){
  const rows=[]
  const key='probe-'+Math.random().toString(36).slice(2)
  let result,shot
  try{
    result=await page.evaluate(maskText,{selectors,key,viewport})
    if(result.probes.length)shot=await page.screenshot({fullPage:!viewport})
  }finally{
    await page.evaluate(id=>{
      CSS.highlights?.delete(id)
      document.getElementById(id)?.remove()
    },key)
  }
  rows.push(...result.skipped.map(selector=>({selector,status:'review'})))
  if(!shot)return rows
  const a=PNG.sync.read(baseline),b=PNG.sync.read(shot)
  for(const probe of result.probes){
    rows.push(a.width!==b.width||a.height!==b.height?{selector:probe.selector,status:'review'}:measure(probe,a,b))
  }
  return rows
}
