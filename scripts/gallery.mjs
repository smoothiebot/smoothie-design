import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {PNG} from 'pngjs'
import {session,inspect,settle,withBrowser} from './browser.mjs'

// Only these public studies belong in the offline source reader.
const files={
  rattle:[1280,800],impressions:[1280,800],caterwaul:[1280,852],
  estuary:[1280,800],departures:[1280,800],beacon:[1280,720,.66],
  skip:[1280,800],register:[960,540,1.2],folding:[960,540],'blue-stair':[1280,800],
  'seed-exchange':[1280,800],orbit:[960,540,.62]
}
const base=new URL('../',import.meta.url)
const directory=new URL('gallery/images/',base)
await mkdir(directory,{recursive:true})
const sources={}
await withBrowser(async browser=>{
  for(const [id,[width,height,frame]] of Object.entries(files)){
    const path=fileURLToPath(new URL('examples/'+id+'.html',base))
    sources[id]=await readFile(path,'utf8')
    const {context,page,errors,open}=await session(browser,path,{width,height},{reducedMotion:'reduce',timezoneId:'UTC',locale:'en-US'})
    // A fictional pre-show instant keeps the stage clock independent of the host.
    await page.clock.setFixedTime(new Date('2030-01-01T19:59:45Z'))
    await page.addInitScript(()=>{window.__recording=true;window.__seekRender=true})
    await open()
    if(id==='caterwaul'){
      // Show two real picks and their conflicts in a fresh browser context.
      await page.locator('[data-pick="1"]').click()
      await page.locator('[data-pick="5"]').click()
    }
    if(frame!==undefined)await page.evaluate(t=>window.__seek(t),frame)
    await settle(page)
    const row=await inspect(page.mainFrame())
    errors.push(...row.errors)
    if(errors.length)throw Error(id+' '+errors.join('\n'))
    const shot=id==='seed-exchange'
      ?await page.locator('#sheet').screenshot()
      :await page.screenshot()
    const rgb=PNG.sync.read(shot)
    await writeFile(new URL(id+'.png',directory),PNG.sync.write(rgb,{colorType:2}))
    await context.close()
  }
})
await writeFile(new URL('gallery/sources.js',base),'const studies = '+JSON.stringify(sources,null,2)+'\n')

// The local browser index is derived from the same Markdown rows as CLI search.
const topics={
  light:'Light',visibility:'Shadows and reflections',surface:'Surface and geometry',
  world:'Environment',camera:'Camera and image',movement:'Motion, input and sound',
  performance:'Performance'
}
const rows=[]
for(const [file,subject] of Object.entries(topics)){
  const content=await readFile(new URL('references/scene/'+file+'.md',base),'utf8')
  let section
  for(const [n,line] of content.split('\n').entries()){
    if(line.startsWith('## '))section=line.slice(3)
    if(!line.startsWith('| ')||/^\| (Choice|---)/.test(line))continue
    const fields=line.slice(1,-1).split('|').map(s=>s.trim())
    const [terms,action,check,approach]=fields
    if(!section||fields.length!==4||fields.some(s=>!s)||!['Art direction','Check the platform','Prototype'].includes(approach))
      throw Error('Unexpected field guide format in '+file+'.md at line '+(n+1))
    rows.push([subject,section,approach,terms,action,check,file+'.md',n+1])
  }
}
await writeFile(new URL('gallery/techniques.js',base),'const items = [\n'+rows.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n]\n')
