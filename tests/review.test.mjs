import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,statSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {withBrowser,session} from '../scripts/browser.mjs'
import {ratio,luminance} from '../scripts/contrast.mjs'
import {losses} from '../scripts/contracts.mjs'

const temp=mkdtempSync(join(tmpdir(),'visual-review-'))
after(()=>rmSync(temp,{recursive:true,force:true}))
const file=name=>join(temp,name)
const state=file('memory')
const read=name=>JSON.parse(readFileSync(file(name),'utf8'))
function put(name,value){
  writeFileSync(file(name),typeof value==='string'?value:JSON.stringify(value))
  return file(name)
}
function run(script,args,ok=true){
  const r=spawnSync(process.execPath,['scripts/'+script+'.mjs',...args],
    {env:{...process.env,SMOOTHIE_STATE_DIR:state,SMOOTHIE_HISTORY:'on',ALLOW_REMOTE_ASSETS:'0'},encoding:'utf8',timeout:120000,killSignal:'SIGKILL'})
  assert.equal(r.status,ok?0:1,r.stderr||String(r.error))
  return r.stdout+r.stderr
}
const html=content=>'<html lang="en"><head><title>Fixture</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main>'+content+'</main></body></html>'
const cards='<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">'+
  ['A','B','C'].map(t=>'<article style="border:1px solid;padding:1em"><h2>'+t+'</h2><p>Example</p></article>').join('')+'</section>'
const source=html('<style>:root{--clay:#af3404;--auth-key:#ffffff} h1{font:700 54px Georgia;text-align:center;color:var(--clay)}</style><h1>Unlock your <em>potential</em></h1>'+cards)
const baseline=put('one.html',source)

test('New checks are advisory, eight initial views and a bounded local style inventory',()=>{
  run('verify',[baseline,file('one')])
  const a=read('one/audit.json')
  assert.equal(a.failures,0)
  assert.deepEqual(a.views.map(v=>v.width),[320,375,414,768,1024,1280,1440,1920])
  assert.deepEqual(a.views[0].tokens.declared,{'--clay':'#af3404'})
  for(const key of ['italic-word','stock-opener','default-layout','repeated-panels'])
    assert.equal(a.ideas.filter(i=>i.code===key&&i.level==='creative').length,1,key)
  assert(!existsSync(state))
})

test('History matches other projects, excludes its own family and stores only categories',()=>{
  const log='memory/history.json'
  run('history',['record',file('one'),'private-client'])
  const bytes=readFileSync(file(log),'utf8')
  assert.doesNotMatch(bytes,/private-client|Georgia|potential|fixture|\.html|#af3404|https?:/i)
  if(process.platform!=='win32')assert.equal(statSync(file(log)).mode&0o777,0o600)
  assert.deepEqual(JSON.parse(run('history',['check',file('one'),'private-client'])),[])
  assert.match(run('history',['check',file('one'),'other']),/recent-repetition/)
  run('history',['record',file('one'),'private-client'])
  assert.equal(read(log).length,1)
  run('history',['forget','private-client'])
  assert.deepEqual(read(log),[])
})

test('Textured backgrounds get sampled at the letters. Effects stay reviewable',async()=>{
  assert.equal(ratio(luminance([255,255,255]),luminance([0,0,0])),21)
  assert(ratio(luminance([119,119,119]),1)<4.5)
  const input=put('contrast.html',html('<style>p{font:16px Arial;background:linear-gradient(90deg,white,#f9f9f9);width:80%}</style><p id="clear">Actual reading sample</p><p id="faint" style="color:#bbb">Faint reading sample</p><p id="layer" style="opacity:.8">Composited</p>'))
  const plan=put('contrast.json',{sizes:[[900,800]]})
  assert.match(run('verify',[input,file('contrast'),plan],false),/color-contrast/)
  const samples=read('contrast/report.json')[0].states[0].contrast
  assert(samples.find(i=>i.selector==='#clear')?.minimum>15)
  assert.equal(samples.find(i=>i.selector==='#faint')?.status,'low')
  assert.equal(samples.find(i=>i.selector==='#layer')?.status,'review')
  assert.match(run('history',['record',file('contrast'),'unfinished'],false),/complete, passing/)
})

test('An honest ledger with repeated, actionable rows has no repetitive-panel warning',()=>{
  const input=put('list.html',source.replaceAll('Example','<button>Inspect</button>').replace('Unlock your <em>potential</em>','Garden inventory'))
  run('verify',[input,file('ledger'),put('ledger.json',{sizes:[[1120,800]]})])
  const a=read('ledger/audit.json')
  assert(!a.ideas.some(i=>i.code==='repeated-panels'))
  assert(a.ideas.some(i=>i.code==='unverified-actions'))
})

test('Redesign comparison protects links, form fields, accessibility roles and test hooks',async()=>{
  const one=put('start.html',html('<h1>Receive a proof</h1><a href="/a?key=private-value">Terms</a><form action="/draft"><label>Address<input name="address" required></label><button data-testid="request">Request</button></form>'))
  const two=put('end.html',html('<h1>Review a proof</h1><a href="/b">Terms</a>'))
  const plan=put('pair.json',{sizes:[[414,896]]})
  for(const [name,input] of [['start',one],['end',two]])run('verify',[input,file(name),plan])
  const before=read('start/audit.json')
  assert.doesNotMatch(JSON.stringify(before.views[0].contract),/private-value|Terms|request|address/)
  const args=[file('start'),file('end'),file('pair')]
  run('compare',args,false)
  const report=read('pair/changes.json')
  for(const key of ['button','destination','test-id','field','textbox','submission'])assert(report.errors.some(e=>e.includes(key)),key)
  assert(report.review.some(e=>e.includes('heading')))
  run('compare',[file('start'),file('start'),file('same')])
  run('compare',[file('start'),file('end'),file('options'),'--visual'])
  await withBrowser(async b=>{
    const {open,page,errors}=await session(b,file('options/compare.html'),{width:940,height:700})
    await open()
    assert.equal(await page.locator('img:visible').count(),2)
    await page.getByRole('button',{name:'Option B'}).click()
    assert.equal(await page.locator('img:visible').count(),1)
    assert(await page.locator('img:visible').evaluate(i=>i.naturalWidth===414))
    assert.deepEqual(errors,[])
  })
})

test('An intact control with a disabled handler fails the replay, even with identical inventory',()=>{
  const base=html('<button aria-pressed="false" onclick="this.setAttribute(\'aria-pressed\',\'true\');document.querySelector(\'output\').textContent=1">Save</button><output>0</output>')
  const plan=put('action.json',{sizes:[[375,812]],steps:[['click','button'],['exact','output','1'],['attribute','button',['aria-pressed','true']]]})
  run('verify',[put('works.html',base),file('works'),plan])
  run('verify',[put('broken.html',base.replace('onclick="','onclick="return;')),file('broken'),plan],false)
  const a=read('works/audit.json'),b=read('broken/audit.json')
  assert.deepEqual(losses(a.views[0].contract,b.views[0].contract),{errors:[],review:[]})
  assert.match(read('broken/report.json')[0].errors.join(),/exact assertion failed/)
  run('compare',[file('works'),file('broken'),file('act')],false)
  const changes=read('act/changes.json')
  assert.match(changes.errors.join(),/Incomplete/)
  assert.equal(changes.unmatched.length,2)
  assert(!changes.errors.some(e=>e.includes('375-812-')))
})

test('Local design search finds composition options and numbered principles',()=>{
  assert.match(run('ideas',['print','poster']),/directions\/identity/)
  assert.match(run('ideas',['time series motion']).split('\n')[0],/Small multiples/)
  assert.match(run('ideas',['confirmation']),/23 · Confirmation/)
})

test('History recognizes a shared illustration row across different palettes and type scales',()=>{
  const art=(size,color,font,order)=>html('<h1 style="font:'+size+'px '+font+'">The collection</h1><div style="display:flex">'+
    order.map(width=>'<svg style="background:'+color+'" width="'+width+'" height="250"></svg>').join('')+'</div>')
  const plan=put('illustration.json',{sizes:[[1280,800]]})
  run('verify',[put('shell.html',art(74,'red','Palatino, serif',[300,301,300])),file('shell'),plan])
  run('verify',[put('vases.html',art(53,'blue','Georgia, serif',[302,300,300])),file('vases'),plan])
  run('history',['record',file('shell'),'same-family'])
  assert.match(run('history',['check',file('vases'),'other-family']),/media-trio/)
  assert.deepEqual(JSON.parse(run('history',['check',file('vases'),'same-family'])),[])
  run('history',['forget','same-family'])
})

test('Hidden copy inside a visible region cannot satisfy a text outcome',()=>{
  const page=put('hidden.html',html('<p>Still saving<span hidden>Saved</span></p>'))
  const plan=put('hidden.json',{sizes:[[960,720]],steps:[['text','p','Saved']]})
  assert.match(run('verify',[page,file('hidden'),plan],false),/text assertion failed/)
})

test('Fixed text is measured against the viewport after scrolling, with clipped probes left open',async()=>{
  const {contrast}=await import('../scripts/contrast.mjs')
  const pagePath=put('pinned.html',html('<style>main{height:3000px}p{position:fixed;top:13px;background:linear-gradient(white,#fafafa);color:#aaa;font:16px Arial}#cut{top:690px}</style><p id="label">Fixed header</p><p id="cut">Clipped footer</p>'))
  await withBrowser(async b=>{
    const {open,page}=await session(b,pagePath,{width:990,height:700})
    await open()
    await page.evaluate(()=>scrollTo(0,1200))
    const before=await page.screenshot({fullPage:true})
    const rows=await contrast(page,before,[['#label'],['#cut']])
    assert.equal(rows.find(r=>r.selector==='#label').status,'low')
    assert.equal(rows.find(r=>r.selector==='#cut').status,'review')
    assert.equal(await page.evaluate(()=>scrollY),1200)
  })
})

test('Disabling a control is a loss and moving inline behavior warrants a replay',async()=>{
  const {inventory}=await import('../scripts/contracts.mjs')
  await withBrowser(async b=>{
    const {open,page}=await session(b,put('actionable.html',html('<button onclick="return false">Approve</button>')),{width:560,height:700})
    await open()
    const before=await inventory(page)
    await page.locator('button').evaluate(el=>{el.disabled=true;el.removeAttribute('onclick')})
    const diff=losses(before,await inventory(page))
    assert.match(diff.errors.join(),/enabled/)
    assert.match(diff.review.join(),/inline-click/)
  })
})

test('Text reduced by slide fitting or SVG scaling gets a review cue without failing the design',()=>{
  const plan=put('scaled.json',{sizes:[[390,844],[1280,800]]})
  for(const [id,content] of [
    ['diagram','<svg width="300" viewBox="0 0 900 300"><text y="60" font-size="24">Pending</text></svg>'],
    ['projection','<section data-slide style="transform-origin:top left;scale:.5;font-size:20px"><p>Next step</p></section>']
  ]){
    const input=put(id+'.html',html(content))
    run('verify',[input,file(id),plan])
    const report=read(id+'/audit.json')
    assert.equal(report.failures,0)
    assert(report.ideas.some(i=>i.code==='scaled-text'&&i.level==='review'))
  }
})

test('Scene choices include a build idea, a check and retrievable names across disciplines',()=>{
  const terms=new Set(), headings=new Set()
  for(const page of ['light','visibility','surface','world','camera','movement','performance']){
    const rows=readFileSync('references/scene/'+page+'.md','utf8').split('\n')
    for(const line of rows.filter(s=>s.startsWith('| ')&&!/^\| (?:Choice|---)/.test(s))){
      const [,names,idea,trade]=line.split('|').map(s=>s.trim())
      assert(idea.length>15&&trade.length>15,names)
      headings.add(names)
      names.split(/, (?![^()]*\))/).forEach(t=>terms.add(t))
    }
  }
  assert(terms.size>=344)
  assert(headings.size>=156)
  for(const name of ['DDGI','Cloud Shadows','Streaming','AgX','Foot IK','HRTF','ReSTIR','Hit Stop','PSO Precaching']){
    const first=run('ideas',[name]).split('\n').find(s=>s.startsWith('references/scene/'))
    assert(first?.includes(name),name)
    if(name==='Streaming')assert.match(first,/surface\.md/)
  }
})
