// Only coarse features are allowed to leave a project's private QA directory.
import {createHash} from 'node:crypto'
import {homedir} from 'node:os'
import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const base=process.env.SMOOTHIE_STATE_DIR||join(process.env.XDG_STATE_HOME||join(homedir(),'.local','state'),'smoothie-design')
const file=join(base,'history.json')
const palette='red orange yellow lime green mint cyan blue indigo violet magenta rose neutral dark mid light other'
const fields={surface:palette,accent:palette,lead:'left center right none',media:'left center right none row',
  alignment:'center left right start end justify none',type:'mono serif sans other',scale:'none compact medium display',
  structure:'panels table list free'}
const traits=['italic-word','stock-opener','repeated-units','gradients','blur','rounded-surfaces','label-stack','paired-media','media-trio','media-strip']
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,20)

function sanitize(profile) {
  const result={}
  for(const [key,allowed] of Object.entries(fields)){
    if(!allowed.split(' ').includes(profile?.[key]))throw Error('Invalid history feature '+key)
    result[key]=profile[key]
  }
  result.traits=traits.filter(t=>profile.traits?.includes(t))
  return result
}
async function entries(){
  let data
  try{data=await readFile(file,'utf8')}catch(e){if(e.code==='ENOENT')return [];throw e}
  return JSON.parse(data).slice(0,24).map(({id,profile})=>{
    if(!/^[0-9a-f]{20}$/.test(id)) throw Error('Invalid history ID')
    return {id,profile:sanitize(profile)}
  })
}
export function repeats(current,prior) {
  const hits=[]
  for(const old of prior){
    const shared=Object.keys(fields).filter(k=>old[k]===current[k]&&current[k]!=='none')
    const habits=old.traits.filter(t=>current.traits.includes(t))
    const layout=shared.filter(k=>['structure','lead','media','alignment'].includes(k))
    if(layout.length>=2&&shared.length>=6&&(habits.length||shared.length===8)){
      hits.push([...shared.map(k=>k+'='+current[k]),...habits])
    }
  }
  const repeated=current.traits.filter(t=>prior.filter(p=>p.traits.includes(t)).length>=2)
  if(!hits.length&&!repeated.length)return []
  return [{level:'creative',code:'recent-repetition',location:'composition',
    evidence:[hits.length?hits.length+' related composition(s) in other projects. '+hits[0].join(', '):'',
      repeated.length?'Recurring treatments. '+repeated.join(', '):''].filter(Boolean).join(' '),
    tryNext:'Start from this project’s distinctive evidence. Change the opening or reading path if the resemblance is incidental. Keep shared brand conventions.'}]
}
export async function lookBack(profile,project){
  if(process.env.SMOOTHIE_HISTORY==='off')return []
  const log=await entries()
  return repeats(profile,log.filter(e=>e.id!==hash(project)).slice(0,12).map(e=>e.profile))
}
async function main(){
  const [op,dir,project]=process.argv.slice(2)
  if(process.env.SMOOTHIE_HISTORY==='off')throw Error('Local history is disabled')
  const log=await entries()
  if(op==='recent'){
    console.log(JSON.stringify(log.slice(0,6).map(e=>e.profile),null,2));return
  }
  if(!['record','check','forget'].includes(op)||!dir||(!project&&op!=='forget'))
    throw Error('history.mjs recent | check DIR PROJECT | record DIR PROJECT | forget PROJECT')
  const id=hash(op==='forget'?dir:project)
  const keep=log.filter(e=>e.id!==id)
  if(op!=='forget'){
    const report=JSON.parse(await readFile(join(dir,'audit.json'),'utf8'))
    const profile=sanitize(report.profile)
    if(op==='check'){console.log(JSON.stringify(repeats(profile,keep.slice(0,12).map(e=>e.profile)),null,2));return}
    if(report.failures!==0||!report.complete)throw Error('Record a complete, passing render after review')
    keep.unshift({id,profile})
  }
  await mkdir(base,{recursive:true,mode:0o700})
  const tmp=file+'.'+process.pid+'.tmp'
  try{
    await writeFile(tmp,JSON.stringify(keep.slice(0,24),null,2)+'\n',{mode:0o600,flag:'wx'})
    await rename(tmp,file)
  } finally {await rm(tmp,{force:true})}
  console.log('Local history contains '+keep.slice(0,24).length+' project profiles')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await main()
