// Load with defer. The paper document works independently of the presentation controls.
;(() => {
  const host=document.querySelector('[data-deck]')
  if(!host || window.__paper || window.__recording) return
  const pages=[...host.querySelectorAll(':scope > [data-slide]')]
  if(!pages.length) return
  const create=(tag,content)=>{
    const el=document.createElement(tag)
    if(content!==undefined)el.textContent=content
    return el
  }
  const label=(page,i)=>page.getAttribute('aria-label')||page.querySelector('h1,h2,h3')?.textContent.trim()||'Slide '+(i+1)
  const button=(name,fn)=>{
    const el=create('button',name)
    el.type='button'
    el.addEventListener('click',fn)
    return el
  }
  const width=pages[0].offsetWidth, height=pages[0].offsetHeight
  if(!width || !height) throw Error('Slides need explicit dimensions before loading the player')
  const style=create('style',`
    @page { size:${width}px ${height}px; margin:0 }
    @media print {
      html,body,[data-deck]{margin:0!important;padding:0!important;display:block!important;print-color-adjust:exact}
      [data-slide]{break-inside:avoid;break-after:page}
      .paper-tools,.paper-list,.paper-list::backdrop{display:none!important}
    }
    .paper-reader{display:none}
    @media screen {
      html:has(.paper-tools),body:has(.paper-tools){margin:0;background:#16171a;overflow:hidden}
      [data-deck]{position:fixed;inset:0 0 var(--bar-size,60px);overflow:hidden;margin:0;padding:0}
      [data-deck]>[data-slide]{position:absolute;left:50%;top:50%;translate:-50% -50%;scale:var(--page-fit,1);margin:0}
      [data-deck]>[data-slide]:not([data-current]){display:none!important}
      .paper-tools,.paper-list {color:#f7f6f0;background:#16171a;font:15px/1.4 system-ui,sans-serif}
      .paper-tools{position:fixed;bottom:0;left:0;right:0;display:flex;justify-content:center;gap:6px;
        align-items:center;flex-wrap:wrap;padding:6px 4px max(6px,env(safe-area-inset-bottom))}
      .paper-tools span{font-variant-numeric:tabular-nums;min-width:64px;text-align:center}
      .paper-tools button,.paper-list button{border:1px solid #62636a;border-radius:6px;min-height:44px;
        padding:6px 12px;font:inherit;background:#292a30;color:inherit;cursor:pointer}
      .paper-tools button:disabled{opacity:.48;cursor:default}
      :is(.paper-tools,.paper-list) button:focus-visible{outline:3px solid #ffcd62;outline-offset:2px}
      .paper-list{padding:20px;border:1px solid #56565e;border-radius:12px;width:min(56rem,82vw);max-height:78dvh}
      .paper-list::backdrop{background:#090a0cd9}
      .paper-list header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 20px}
      .paper-list div{display:grid;gap:15px;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr))}
      .paper-list div button{display:grid;align-content:start;text-align:left;gap:8px;overflow-wrap:anywhere;padding:12px}
      .paper-list img{width:100%;height:auto;display:block;border-radius:3px}
      .paper-list [aria-current]{border-color:#ffcd62;color:#ffda8b}
      @media(max-aspect-ratio:4/5) and (min-height:440px) and (max-width:720px){
        .paper-tools .paper-reader:not(:empty){
          display:block;box-sizing:border-box;width:100%;padding:0 6vw;margin:0 auto 5vh;
          font:17px/1.45 system-ui,sans-serif;max-height:24vh;overflow:auto;overflow-wrap:anywhere
        }
      }
      @media(max-height:340px){.paper-tools{padding:1px}}
    }`)
  document.head.append(style)
  let index=0
  const nav=create('nav')
  nav.className='paper-tools'
  nav.setAttribute('aria-label','Slides')
  const reader=create('p')
  reader.className='paper-reader'
  const count=create('span')
  count.setAttribute('role','status')
  const panel=create('dialog')
  panel.className='paper-list'
  panel.setAttribute('aria-label','Slide overview')
  const head=create('header'), tiles=create('div')
  head.append(create('strong','Slides'),button('Close',()=>panel.close()))
  panel.append(head,tiles)

  function fit(){
    host.style.setProperty('--bar-size',nav.offsetHeight+'px')
    const box=pages[index]
    const factor=Math.min(host.clientWidth/box.offsetWidth,host.clientHeight/box.offsetHeight)
    if(factor>0)host.style.setProperty('--page-fit',String(factor))
  }
  function visit(n,update=true){
    index=Math.max(0,Math.min(n,pages.length-1))
    const focused=document.activeElement
    pages.forEach((slide,i)=>{
      slide.toggleAttribute('data-current',i===index)
      if(i===index)options[i].setAttribute('aria-current','page')
      else options[i].removeAttribute('aria-current')
    })
    back.disabled=!index
    next.disabled=index===pages.length-1
    reader.textContent=pages[index].dataset.reading||''
    reader.scrollTop=0
    count.textContent=(index+1)+' / '+pages.length
    count.setAttribute('aria-label','Slide '+(index+1)+' of '+pages.length+' — '+label(pages[index],index))
    if(focused?.disabled&&nav.contains(focused)) overview.focus()
    if(update) {
      const hash='#slide-'+(index+1)
      try { history.replaceState(history.state,'',hash) }
      catch { if(location.hash!==hash) location.hash=hash }
    }
    fit()
  }

  const options=pages.map((page,i)=>{
    const name=(i+1)+'  '+label(page,i)
    const tile=button(name,()=>{visit(i);panel.close()})
    if(page.dataset.thumb){
      const thumb=create('img')
      thumb.alt=''
      thumb.src=page.dataset.thumb
      tile.prepend(thumb)
    }
    tiles.append(tile)
    return tile
  })
  function show(){
    panel.showModal()
    options[index].focus()
  }
  const overview=button('Overview',show)
  const back=button('Back',()=>visit(index-1)),next=button('Next',()=>visit(index+1))
  back.dataset.back=''
  next.dataset.next=''
  nav.append(reader,back,count,next,overview)
  document.body.append(nav,panel)
  panel.addEventListener('close',()=>overview.focus({preventScroll:true}))
  function readHash(){
    const n=/^#slide-([1-9]\d*)$/.exec(location.hash)
    visit(n?Number(n[1])-1:0,false)
  }
  readHash()
  const resize=new ResizeObserver(fit)
  resize.observe(nav)
  resize.observe(host)
  window.addEventListener('hashchange',readHash)
  window.addEventListener('beforeprint',()=>{if(panel.open)panel.close()})
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.metaKey||event.altKey||event.ctrlKey||event.shiftKey||event.isComposing)return
    const target=event.target,key=event.key
    if(target.isContentEditable||target.closest('input,textarea,select,audio,video,[role=slider],[role=textbox]'))return
    const offset={ArrowRight:1,ArrowLeft:-1,PageDown:1,PageUp:-1}[key]
    if(panel.open){
      const current=options.indexOf(target)
      if(current>=0&&offset){
        event.preventDefault()
        options[Math.min(options.length-1,Math.max(0,current+offset))].focus()
      }
      return
    }
    if(target.closest('dialog')||document.querySelector('dialog[open]'))return
    if(key===' ' && target.closest('button,a,[role=button]'))return
    if(key==='o'||key==='Escape'){event.preventDefault();show();return}
    const dest=offset?index+offset:({' ':index+1,Home:0,End:pages.length-1})[key]
    if(Number.isInteger(dest)){event.preventDefault();visit(dest)}
  })
})()
