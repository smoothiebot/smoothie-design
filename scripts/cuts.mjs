// Work from decoded frames. The sheet stays next to the review, never in the film.
import {execFileSync} from 'node:child_process'
import {mkdir,readFile,stat,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

export function timing({shots,overlaps=[],overlays=[]}){
  if(!Array.isArray(shots)||!shots.length||shots.length>64||
     !shots.every(n=>Number.isSafeInteger(n)&&n>0&&n<=1e6)||
     !Array.isArray(overlaps)||overlaps.length>=shots.length||
     !Array.isArray(overlays)||overlays.length>64)throw Error('Supply 1–64 shot lengths in frames and at most one overlap per join')
  const ranges=[],samples=new Set([0])
  const around=t=>[t-1,t,t+1].forEach(n=>samples.add(n))
  let end=0
  for(const [i,length] of shots.entries()){
    const overlap=i&&i<=overlaps.length?overlaps[i-1]:0
    if(!Number.isInteger(overlap)||overlap<0||overlap>=length||
       (i&&overlap+(overlaps[i-2]??0)>=shots[i-1]))throw Error('Leave at least one unshared frame per shot')
    const start=end-overlap
    if(i){around(start);if(overlap)around(end)}
    end=start+length
    ranges.push({start,end})
  }
  for(const effect of overlays){
    if(!Number.isInteger(effect?.start)||!Number.isInteger(effect?.frames)||effect.start<0||
       effect.frames<=0||effect.start+effect.frames>end)throw Error('Overlay outside the cut')
    around(effect.start)
    around(effect.start+effect.frames)
  }
  samples.add(end-2)
  samples.add(end-1)
  return {frames:end,ranges,samples:[...samples].filter(n=>n>=0&&n<end).sort((a,b)=>a-b)}
}

async function review([input,plan,out]){
  if(!input||!plan||!out)throw Error('node scripts/cuts.mjs LOCAL_VIDEO PLAN.json NEW_DIRECTORY')
  if(!(await stat(input)).isFile())throw Error('Use a local video file')
  const result=timing(JSON.parse(await readFile(plan,'utf8')))
  const file=resolve(input)
  const options=['-v','error','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm,gif']
  const count=Number(execFileSync('ffprobe',[...options,'-select_streams','v:0','-count_frames',
    '-show_entries','stream=nb_read_frames','-of','csv=p=0',file],{encoding:'utf8'}).trim())
  if(count!==result.frames)throw Error('Expected '+result.frames+' frames, decoded '+count)
  await mkdir(out,{mode:0o700})
  const filter=result.samples.map(n=>'eq(n\\,'+n+')').join('+')
  execFileSync('ffmpeg',[...options,'-nostdin','-i',file,'-map','0:v:0','-vf','select='+filter,
    '-fps_mode','passthrough','-start_number','0','-n','%04d.png'],{cwd:out})
  result.images=result.samples.map((frame,i)=>({frame,file:String(i).padStart(4,'0')+'.png'}))
  for(const image of result.images)await stat(join(out,image.file))
  await writeFile(join(out,'frames.json'),JSON.stringify(result,null,2)+'\n')
  const figures=result.images.map(({frame,file})=>'<figure><img src="'+file+'" alt="Frame '+frame+'"><figcaption>Frame '+frame+'</figcaption></figure>')
  await writeFile(join(out,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Cut review</title><style>body{font:16px system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:16px}figure{margin:0}img{width:100%}</style><h1>Cut review</h1><main>'+figures.join('')+'</main>')
  console.log(count+' decoded frames. Inspect '+result.samples.length+' samples in '+join(out,'index.html'))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await review(process.argv.slice(2))
