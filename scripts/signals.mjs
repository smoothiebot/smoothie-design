// Browser-side observations. These are prompts for a reviewer, never pass/fail rules.
export function observeDesign() {
  const root=document.documentElement
  const $=(sel,el=document)=>[...el.querySelectorAll(sel)]
  const shown=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true}) &&
    e.getBoundingClientRect().width>1 && e.getBoundingClientRect().height>1
  const visible=$('body *').filter(shown)
  const main=document.querySelector('main')||document.body
  const lead=$('h1,[role=heading][aria-level="1"]',main).find(shown)||$('h2,[role=heading]',main).find(shown)
  const loc=el=>{
    if (!el) return 'body'
    if (el.id) return '#'+CSS.escape(el.id)
    const bits=[]
    for(let e=el;e&&e!==document.body&&bits.length<4;e=e.parentElement){
      bits.unshift(e.localName+':nth-child('+([...e.parentElement.children].indexOf(e)+1)+')')
    }
    return bits.join(' > ')
  }
  function add(map,key) {if(key)map.set(key,1+(map.get(key)||0))}
  const top=(m,n=8)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([value,uses])=>({value,uses}))
  const textColors=new Map(),fills=new Map(),type=new Map(),spacing=new Map(),radii=new Map()
  const families=new Set(), featureFlags=new Set(), ideas=[]
  const note=(level,code,el,evidence,tryNext)=>{
    if (!ideas.some(i=>i.code===code)) ideas.push({level,code,location:loc(el),evidence,tryNext})
  }
  let gradients=0,glass=0,round=0,cardGroups=0,eyebrows=0
  const directText=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())
  const paint=e=>{const s=getComputedStyle(e);return s.backgroundColor!=='rgba(0, 0, 0, 0)'||s.boxShadow!=='none'||parseFloat(s.borderTopWidth)>0}
  for(const el of visible){
    const s=getComputedStyle(el), rect=el.getBoundingClientRect()
    if(directText(el)){
      add(textColors,s.color)
      const font=s.fontFamily.split(',')[0].replace(/['"]/g,'').trim()
      families.add(font)
      add(type,[font,s.fontWeight,s.fontSize,s.lineHeight,s.letterSpacing].join(' / '))
    }
    if(s.backgroundColor!=='rgba(0, 0, 0, 0)') add(fills,s.backgroundColor)
    for(const v of [s.rowGap,s.columnGap,s.paddingTop,s.paddingInlineStart,s.marginBlockEnd])
      if(parseFloat(v)>0)add(spacing,v)
    if(parseFloat(s.borderTopLeftRadius)>0) add(radii,s.borderTopLeftRadius)
    if(s.backgroundImage.includes('gradient(')&&![...el.children].some(child=>
      child.localName==='img'&&child.naturalWidth&&child.offsetWidth>=rect.width-1&&child.offsetHeight>=rect.height-1))gradients++
    if(s.backdropFilter?.includes('blur('))glass++
    if(parseFloat(s.borderTopLeftRadius)>=14&&paint(el)&&rect.width>80)round++
    if(el.localName==='p' && (el.innerText||'').length>220 && s.writingMode==='horizontal-tb'){
      const range=document.createRange()
      range.selectNodeContents(el)
      const lines=new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size
      const chars=Math.round(el.innerText.length/Math.max(lines,1))
      if(chars>95)note('polish','measure',el,chars+' characters per line on average in a long passage','Try a narrower reading column or more leading. Compare how easily the eye returns to the next line.')
    }
    if(/^H[1-4]$/.test(el.tagName)){
      const prev=el.previousElementSibling
      if(prev&&shown(prev)&&getComputedStyle(prev).textTransform==='uppercase'&&prev.textContent.length<46)eyebrows++
    }
    if(!['grid','flex'].includes(s.display)||el.children.length<3||el.closest('nav,table,[role=grid]'))continue
    const cards=[...el.children].filter(e=>shown(e)&&e.offsetWidth>100&&e.offsetHeight>65&&paint(e))
    if(cards.length<3)continue
    const shapes=cards.map(e=>[...e.children].map(n=>n.localName).join('-'))
    const alike=shapes.filter(v=>v===shapes[0]).length
    if(alike<3)continue
    cardGroups++
    const semantic=cards.some(e=>e.querySelector('input,button,a,output,time,progress,canvas'))||el.matches('ol,ul')
    if(!semantic && cards.some(e=>e.querySelector('h2,h3,h4'))){
      note('creative','repeated-panels',el,alike+' panels repeat an identical content structure','Can one real demonstration replace the interchangeable claims? Preserve parallel units when people compare them.')
    }
  }
  // The layout font size can be misleading once a slide or diagram is scaled.
  let smallest
  for(const el of visible){
    if(!directText(el)||!el.closest('[data-slide],svg'))continue
    const rect=el.getBoundingClientRect()
    if(rect.bottom<=0||rect.right<=0||rect.top>=innerHeight||rect.left>=innerWidth)continue
    let scale
    if(el instanceof SVGTextContentElement){
      const matrix=el.getScreenCTM()
      if(matrix)scale=Math.hypot(matrix.c,matrix.d)
    }else if(el instanceof HTMLElement&&el.offsetHeight>0){
      scale=rect.height/el.offsetHeight
    }
    const nominal=parseFloat(getComputedStyle(el).fontSize)
    const size=scale*nominal
    if(scale>0&&scale<.85&&size<12&&(!smallest||size<smallest.size))smallest={el,nominal,size}
  }
  if(smallest)note('review','scaled-text',smallest.el,
    'Fitting reduces '+Number(smallest.nominal.toFixed(1))+'px type to about '+smallest.size.toFixed(1)+'px here',
    'Read the consequential labels at final size. Try a direct annotation, a detail view or a readable companion. A thumbnail can stay small.')
  const heading=lead&&getComputedStyle(lead)
  const size=lead?parseFloat(heading.fontSize):0
  const text=lead?.innerText?.trim()||''
  const mixed=lead&&$('*',lead).some(c=>c.innerText?.trim()&&getComputedStyle(c).fontStyle!==heading.fontStyle)
  const headingFont=heading?.fontFamily.split(',')[0]||''
  const typeStyle=/mono|courier|menlo|consolas/i.test(headingFont)?'mono':
    /sans|helvetica|arial|inter|verdana|system-ui/i.test(headingFont)?'sans':
    /georgia|times|garamond|^["']?serif|baskerville|bodoni|didot|palatino|iowan/i.test(headingFont)? 'serif':/sans-serif/i.test(heading?.fontFamily)?'sans':/\bserif\b/i.test(heading?.fontFamily)?'serif':'other'
  // Group adjacent, aligned illustrations. Picking a single widest image makes a
  // balanced row look like a different composition after a subpixel width change.
  const images=$('img,video,canvas,svg',main).filter(shown).map(el=>({el,r:el.getBoundingClientRect()}))
    .filter(({r})=>r.width*r.height>innerWidth*innerHeight*.035 && r.top<innerHeight && r.bottom>0)
    .sort((a,b)=>b.r.width*b.r.height-a.r.width*a.r.height)
  const largest=images[0]?.r
  const row=images.filter(({r})=>Math.abs(r.bottom-largest.bottom)<.17*largest.height &&
    r.width>=.67*largest.width && r.height>=.67*largest.height).sort((a,b)=>a.r.x-b.r.x)
  const grouped=row.length>1 && row.every(({r},i)=>!i||r.left>=row[i-1].r.right-1)
  if(grouped)featureFlags.add(row.length===2?'paired-media':row.length===3?'media-trio':'media-strip')
  const media=images[0]?.el
  const position=el=>{
    if(!el)return 'none'
    const r=el.getBoundingClientRect()
    const center=(r.x+r.width/2)/innerWidth
    return center<.38?'left':center>.62?'right':'center'
  }
  const signature=lead&&lead.querySelector('em,i')
  if(mixed && signature && signature.textContent.trim().split(/\s+/).length===1){
    featureFlags.add('italic-word')
    note('creative','italic-word',lead,'A single word changes voice inside the headline','Read it without the emphasis. Keep it if it changes meaning or reinforces the subject. Check recent work for repetition.')
  }
  if(/^(?:welcome to|meet the future of|the future of|unlock (?:your|the)|elevate your|reimagine|revolutioni[sz]e|experience the power of)\b/i.test(text)){
    featureFlags.add('stock-opener')
    note('creative','stock-opener',lead,'The headline opens with a reusable promise','Try a concrete outcome, a place, an actual object or a distinctive verb from the brief.')
  }
  if(lead&&heading.textAlign==='center'&&size>=42&&cardGroups&&!media){
    note('creative','default-layout',lead,'Centered display type leads into repeated boxes without a prominent demonstration','Try leading with the task or evidence. Compare it with the current scan path.')
  }
  if(eyebrows>=3)note('creative','repeated-labels',main,eyebrows+' headings have a short all-caps preface','Keep the labels that help orientation. Test removing the rest.')
  if(gradients+glass>=3&&round>=3)note('creative','stacked-effects',main,gradients+' gradients, '+glass+' blurs and '+round+' rounded surfaces','Remove one effect in a proof and check what loses meaning.')
  if(families.size>3)note('polish','type-roles',main,families.size+' leading type families','Inspect fallback glyphs, code and brand marks. Consolidate roles that have the same job.')
  if(cardGroups)featureFlags.add('repeated-units')
  if(gradients>=3)featureFlags.add('gradients')
  if(glass>=2)featureFlags.add('blur')
  if(round>=3)featureFlags.add('rounded-surfaces')
  if(eyebrows>=3)featureFlags.add('label-stack')
  const surface=[document.body,root].map(e=>getComputedStyle(e).backgroundColor).find(v=>v!=='rgba(0, 0, 0, 0)')||'rgb(255, 255, 255)'
  function hue(s){
    const [r,g,b]=s.match(/\d+(\.\d+)?/g)?.map(Number)||[]
    const hi=Math.max(r,g,b),d=hi-Math.min(r,g,b)
    if(!s.startsWith('rgb'))return 'other'
    if(d<28)return hi<100?'dark':hi<194?'mid':'light'
    const a=hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d
    return ['red','orange','yellow','lime','green','mint','cyan','blue','indigo','violet','magenta','rose'][(Math.round(a*2)+12)%12]
  }
  const accent=[...top(fills,24),...top(textColors,24)].map(e=>hue(e.value)).find(v=>!['dark','mid','light','other'].includes(v))||'neutral'
  const vars=[]
  const style=getComputedStyle(root)
  for(const name of style) {
    if(!name.startsWith('--')||/secret|token-key|password|credential|auth|private|user|session|client/i.test(name))continue
    const val=style.getPropertyValue(name).trim()
    if(/^(?:#[0-9a-f]{3,8}|-?[\d.]+(?:px|rem|em|%|vw|vh)?|(?:rgb|hsl|oklch)a?\([\d.,% /-]+\))$/i.test(val))
      vars.push([name,val])
    else if(/font|mono|serif|sans|family|typeface/i.test(name)&&/^[a-zA-Z ,'"-]{1,80}$/.test(val)&&
      [...families].some(f=>val.toLowerCase().includes(f.toLowerCase())))vars.push([name,val])
  }
  const profile={surface:hue(surface),accent,lead:position(lead),media:grouped?'row':position(media),
    alignment:heading?.textAlign.replace(/^-webkit-/,'')||'none',type:typeStyle,scale:size===0?'none':size<36?'compact':size<62?'medium':'display',
    structure:cardGroups?'panels':main.querySelector('table,[role=grid]')?'table':main.querySelector('ol,ul')?'list':'free',
    traits:[...featureFlags].sort()}
  return {profile,ideas,tokens:{declared:Object.fromEntries(vars.slice(0,120)),surface,
    foregrounds:top(textColors),fills:top(fills),type:top(type,14),spacing:top(spacing),radii:top(radii)}}
}
