import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {digest,losses} from './contracts.mjs'

const [left,right,out,mode]=process.argv.slice(2)
if(!out||(mode&&mode!=='--visual')) throw Error('node scripts/compare.mjs BEFORE AFTER OUTPUT [--visual]')
const visual=mode==='--visual'
const read=async path=>JSON.parse(await readFile(join(path,'audit.json'),'utf8'))
const [a,b]=await Promise.all([read(left),read(right)])
if(a.schema!==2||b.schema!==2)throw Error('Expected two version 2 audits')
const key=v=>[v.width,v.height,v.stage].join('-')
const result={mode:visual?'visual':'redesign',errors:[],review:[],matched:0,moments:0,unmatched:[]}
if(!a.complete||!b.complete)result.errors.push('Incomplete rendering or action sequence')
if(!visual&&a.plan!==b.plan)result.errors.push('Use the same interaction plan and settings on both runs')
if(a.failures)result.review.push(a.failures+' failure(s) in the baseline. Inspect the original report.')
if(b.failures)result.errors.push(b.failures+' failure(s) in the candidate. Inspect its report.')
if(!a.steps&&!visual)result.review.push('No actions replayed. Control inventory cannot prove behavior.')
const snapshots=[],images={},ids=new Set(a.views.map(key))
const after=new Map(b.views.map(v=>[key(v),v]))
async function imagesFor(id){
  return Promise.all([left,right].map(async dir=>{
    const data=await readFile(join(dir,id+'.png'))
    const hash=digest(data)
    images[hash]??=data.toString('base64')
    return hash
  }))
}
for(const before of a.views){
  const id=key(before)
  if(!/^\d+-\d+-\d+$/.test(id))throw Error('Invalid snapshot key')
  const next=after.get(id)
  if(!next){
    result.unmatched.push({id,missing:'candidate'})
    continue
  }
  if(!visual){
    const missing=losses(before.contract,next.contract)
    for(const level of ['errors','review']) for(const line of missing[level])result[level].push(id+' '+line)
  }
  result.matched++
  const offsets=[...new Set([...(before.moments??[]),...(next.moments??[])])]
  for(const at of offsets){
    if(!Number.isInteger(at)||at<0||at>10000)throw Error('Invalid transition time')
    const tap=id+'-at-'+at
    if(!before.moments?.includes(at)||!next.moments?.includes(at)){
      result.unmatched.push({id:tap,missing:before.moments?.includes(at)?'candidate':'baseline'})
      continue
    }
    snapshots.push({id:tap,pair:await imagesFor(tap),at})
    result.moments++
  }
  const pair=await imagesFor(id)
  const prior=snapshots.at(-1)
  if(prior?.size===before.width+'x'+before.height&&prior.last+1===before.stage&&
    pair.every((image,i)=>prior.pair[i]===image))prior.last=before.stage
  else snapshots.push({id,pair,size:before.width+'x'+before.height,last:before.stage})
}
for(const row of b.views)if(!ids.has(key(row)))result.unmatched.push({id:key(row),missing:'baseline'})
if(result.unmatched.length){
  const category=visual||!a.complete||!b.complete?'review':'errors'
  result[category].push(result.unmatched.length+' unmatched views. See unmatched in changes.json.')
}
if(!result.matched)result.errors.push('No matching widths and steps to inspect')
await mkdir(out,{recursive:true,mode:0o700})
await writeFile(join(out,'changes.json'),JSON.stringify(result,null,2)+'\n',{mode:0o600})
if(snapshots.length){
  const labels=visual?['Option A','Option B']:['Before','After']
  const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Compare screens</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#ecece8;color:#22221e;font:16px system-ui,sans-serif}
header{display:flex;align-items:center;justify-content:center;gap:1rem;padding:1rem;flex-wrap:wrap;background:white;border-bottom:1px solid #ccc}
[role=group]{display:flex;gap:.25rem} select{max-width:100%}
select,button{font:inherit;color:inherit;background:white;border:1px solid #888;padding:.55em .8em;border-radius:4px}
button{cursor:pointer}button[aria-pressed=true]{background:#252724;color:white}
main{display:flex;gap:1rem;padding:1rem;align-items:start;justify-content:center}
figure{margin:0;min-width:0;flex:0 1 auto}figcaption{font-weight:600;margin-bottom:.5rem}
img{display:block;max-width:100%;height:auto;box-shadow:0 1px 5px #1112}
@media(max-width:620px){main{flex-direction:column}figure{max-width:100%;margin:auto}header{gap:.5rem;padding:.7rem}button{padding:.55em}}
</style>
<header><select aria-label="Screen and step"></select><div role="group" aria-label="Show"><button aria-pressed="true">Both</button><button aria-pressed="false">LABEL_A</button><button aria-pressed="false">LABEL_B</button></div></header>
<main><figure><figcaption>LABEL_A</figcaption><img alt="LABEL_A render"></figure>
<figure><figcaption>LABEL_B</figcaption><img alt="LABEL_B render"></figure></main>
<script>
const {frames,images}=FRAMES
const menu=document.querySelector('select')
for(const [i,f] of frames.entries()){
 const [w,h,s]=f.id.split('-')
 const label=f.at!==undefined?'Step '+s+' · ~'+f.at+' ms':f.last>+s?'Steps '+s+'–'+f.last:s==='0'?'Initial view':'Step '+s
 menu.add(new Option(w+' × '+h+' · '+label,i))
}
function apply(){
 document.querySelectorAll('img').forEach((image,n)=>{image.src='data:image/png;base64,'+images[frames[menu.selectedIndex].pair[n]]})
}
menu.onchange=apply;apply()
const buttons=document.querySelectorAll('button')
buttons.forEach((button,n)=>button.onclick=()=>{
 buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
 document.querySelectorAll('figure').forEach((f,i)=>f.hidden=n>0&&i!==n-1)
})
</script></html>`.replaceAll('LABEL_A',labels[0]).replaceAll('LABEL_B',labels[1]).replace('FRAMES',JSON.stringify({frames:snapshots,images}))
  await writeFile(join(out,'compare.html'),html,{mode:0o600})
}
console.log(result.matched+' screen pairs. '+result.moments+' transition pairs. '+result.errors.length+' failures. '+result.review.length+' review items.')
if(result.errors.length){console.error(result.errors.slice(0,8).join('\n'));process.exitCode=1}
