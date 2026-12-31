import {test, after} from 'node:test'
import {chromium} from 'playwright'
import {withBrowser} from '../scripts/browser.mjs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {existsSync, mkdtempSync, rmSync, writeFileSync, readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const where=mkdtempSync(join(tmpdir(),'action-check-'))
after(()=>rmSync(where,{recursive:true,force:true}))
function fixture(name,text){
  const path=join(where,name)
  writeFileSync(path,text)
  return path
}
let counter=0
const sheet=fixture('main.css','button{font-size:18px;padding:12px} body{color:black;background:white}')
function check(body,steps=[],css='main.css',sizes=[[390,844]],moments=[]){
  const source=fixture('job.html','<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Order</title><link rel="stylesheet" href="'+css+'"><main><h1>Order</h1>'+body+'</main></html>')
  const out=join(where,String(++counter))
  const plan=fixture('plan.json',JSON.stringify({sizes,steps,pixels:false,moments}))
  const run=spawnSync(process.execPath,['scripts/verify.mjs',source,out,plan],{encoding:'utf8',timeout:45000,killSignal:'SIGKILL'})
  if(run.error)throw run.error
  assert(existsSync(join(out,'report.json')),run.stderr||'Verifier exited without a report')
  const results=JSON.parse(readFileSync(join(out,'report.json'),'utf8'))
  return {ok:run.status===0,results,out,errors:results.flatMap(r=>r.errors).join(' '),counts:results.map(r=>r.states.length)}
}
test('Local CSS loads once. Missing resources and real contrast errors still fail',()=>{
  assert(check('<button>Request</button>').ok)
  assert.match(check('<p style="color:#eee">Hard to read</p>').errors,/color-contrast/)
  assert.match(check('<button>Request</button>',[],'absent.css').errors,/Failed|ERR_FILE_NOT_FOUND/)
})
test('The first-view action works with keyboard or touch and checks actual outcomes',()=>{
  const source=`<button id="add" onpointerdown="this.dataset.method=event.pointerType" onclick="this.disabled=true;document.querySelector('output').textContent=this.dataset.method||'key'">Reserve</button><output>Open</output>`
  const steps=[['reach','#add'],['enabled','#add'],['activate','#add'],['disabled','#add']]
  const phone=check(source,[...steps,['exact','output','touch']])
  assert(phone.ok,phone.errors)
  const desktop=check(source,[...steps,['exact','output','key']],'main.css',[[1280,800]])
  assert(desktop.ok,desktop.errors)
  const covered=check(source+'<div style="position:fixed;inset:0;background:white"></div>',[['reach','#add']])
  assert.match(covered.errors,/covered/)
  const offscreen=check('<div style="height:1200px"></div>'+source,[['reach','#add']])
  assert.match(offscreen.errors,/viewport/)
})

test('Motion review samples an action once and flags overlapping boxes without penalizing layered artwork',()=>{
  const source=`<button onclick="document.querySelector('output').textContent+='!'; document.querySelector('i').hidden=false">Collect</button>
  <output style="position:absolute;left:20px;top:250px">20</output>
  <i hidden style="position:absolute;left:21px;top:251px;width:12px;height:10px;pointer-events:none;background:orange"></i>
  <i style="position:absolute;left:129px;top:251px;width:12px;height:10px;background:red"></i>`
  const run=check(source,[['activate','button'],['exact','output','20!']],'main.css',[[390,844]],
    [{step:1,at:[0,100],moving:'i',protect:'output'},{step:2,at:[0]}])
  assert(run.ok,run.errors)
  const [first,active,final]=run.results[0].states
  assert(!first.frames)
  assert.equal(active.frames.length,2)
  assert.equal(final.frames.length,1)
  assert.equal(final.frames[0].crossings,undefined)
  const compare=join(where,'comparison')
  const paired=spawnSync(process.execPath,['scripts/compare.mjs',run.out,run.out,compare],{encoding:'utf8'})
  assert.equal(paired.status,0,paired.stderr)
  assert.equal(JSON.parse(readFileSync(join(compare,'changes.json'),'utf8')).moments,3)
  assert.match(readFileSync(join(compare,'compare.html'),'utf8'),/390-844-1-at-100/)
  for(const frame of active.frames){
    assert.equal(frame.crossings,1)
    assert.equal(frame.protected,1)
    assert.equal(frame.moving,2)
    assert(frame.to>=frame.from)
    assert(active.review.some(r=>r.includes(frame.shot)))
    assert(readFileSync(join(run.out,frame.shot)).length>200)
  }
})

test('A transient launch exit can recover without replaying the work',async t=>{
  let attempts=0,actions=0,closed=0
  const launch=t.mock.method(chromium,'launch',async options=>{
    attempts++
    if(!options)throw Error("Executable doesn't exist")
    if(attempts===2)throw Error('Browser closed during startup')
    return {async close(){closed++}}
  })
  await assert.rejects(withBrowser(async()=>{
    actions++
    throw Error('The page failed after the action')
  }),/page failed after the action/)
  assert.deepEqual([attempts,actions,closed],[3,1,1])
  launch.mock.mockImplementation(async()=>{throw Error("Executable doesn't exist")})
  await assert.rejects(withBrowser(async()=>{actions++}),/Install Chrome/)
  assert.equal(actions,1)
  assert.equal(launch.mock.callCount(),5)
})

test('A watched neighbor can move without receiving focus. A fixed neighbor stays quiet.',()=>{
  const body='<button id="save" onclick="document.querySelector(\'output\').style.width=\'85px\'">Save</button>'+
    '<output style="display:inline-block;width:55px">Pending</output><button id="cancel">Cancel</button>'+
    '<details><summary style="padding:14px">More</summary>Optional</details>'
  const run=check(body,[['click','#save'],['click','summary']],'main.css',[[390,844],[1280,800]],
    [{step:1,at:[0,80],stable:['#cancel','#save']},{step:2,at:[0],stable:['#cancel']}])
  assert(run.ok,run.errors)
  for(const {states} of run.results){
    const {stability}=states[1]
    assert.deepEqual(stability.issues.map(i=>[i.code,i.location]),[['neighbor-shift','#cancel']])
    assert.match(stability.issues[0].evidence,/30.00 CSS px/)
    assert.deepEqual(stability.samples.map(s=>s.phase),[0,80,'settled'])
    assert(stability.samples.every(s=>s.from<=s.to))
    assert.deepEqual(states[2].stability.issues,[])
  }
})

test('Missing, ambiguous, hidden and replaced neighbors are inconclusive',()=>{
  const body='<button onclick="const n=document.querySelector(\'#old\');n.replaceWith(n.cloneNode(true))">Change</button>'+
    '<button id="old">Cancel</button><button hidden id="hidden">Retry</button>'
  const run=check(body,[['click','button:first-of-type']],'main.css',[[390,844]],
    [{step:1,at:[0],stable:['#missing','button','#hidden','#old']}])
  assert(run.ok,run.errors)
  const result=run.results[0].states[1].stability
  assert.deepEqual(result.samples[0].targets.map(t=>t.reason),['missing','ambiguous','hidden','replaced'])
  assert.equal(result.issues.filter(i=>i.code==='neighbor-inconclusive').length,4)
})
