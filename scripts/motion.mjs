import {soundtrack,cueList,localAudio} from './audio.mjs'
import {execFileSync} from 'node:child_process'
import {copyFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {extname,join,resolve} from 'node:path'
import {inspect,session,settle,withBrowser} from './browser.mjs'

const [input,destination,...all]=process.argv.slice(2)
const args=all.slice(0,4), flags=all.slice(4)
const extras={}
while(flags.length){
  const [key,value]=flags.splice(0,2)
  if(!['--audio','--cues'].includes(key)||!value||extras[key])throw Error('Expected --audio FILE and/or --cues FILE')
  extras[key]=value
}
const [seconds,width,height,fps]=args.map(Number)
const format=extname(destination || '').toLowerCase()
const frames=Math.round(seconds*fps)
if (!input || !['.mp4','.gif'].includes(format) || args.length!==4 ||
  ![width,height,fps,frames].every(n=>Number.isSafeInteger(n)&&n>0) ||
  Math.abs(frames-seconds*fps)>1e-6) {
  throw Error('node scripts/motion.mjs INPUT.html OUTPUT.mp4|OUTPUT.gif SECONDS WIDTH HEIGHT FPS [--audio MIX.wav] [--cues CUES.json] (whole frame count)')
}
const gif=format==='.gif'
if (!gif && (width%2 || height%2)) throw Error('Use even dimensions for YUV 4:2:0')
if (gif && fps>50) throw Error('Choose a GIF frame rate at or below 50 for centisecond timing')
for (const name of ['ffmpeg','ffprobe']) execFileSync(name,['-version'],{stdio:'ignore'})
if(gif&&extras['--audio'])throw Error('GIF cannot carry audio. Use MP4.')
const audio=extras['--audio']?await soundtrack(extras['--audio']):null
if(audio && audio.seconds>seconds+.002)throw Error('The audio is longer than the cut. Adjust duration or trim it deliberately.')
const cues=await cueList(extras['--cues'],seconds)
if([input,...Object.values(extras)].some(f=>resolve(f)===resolve(destination)))throw Error('Choose a separate output path')
const temp=await mkdtemp(join(tmpdir(),'motion-'))
const target=join(temp,'render'+format)
try {
  await withBrowser(async browser => {
    const {page,open,errors}=await session(browser,input,{width,height})
    await page.addInitScript(list=>{
      if(list.length)window.__cues=list
      window.__recording=true
      window.__seekRender=true
    },cues)
    await open()
    const custom = await page.evaluate(()=>typeof window.__seek==='function')
    if (!custom && !await page.evaluate(()=>document.getAnimations().length)) {
      await page.waitForFunction(()=>typeof window.__seek==='function')
    }
    if(cues.length && !await page.evaluate(()=>window.__usesCues===true && typeof window.__seek==='function'))
      throw Error('The scene must use window.__cues, set window.__usesCues and implement window.__seek')
    const review=new Set()
    for (let i=0;i<frames;i++) {
      await page.evaluate(async t=>{
        if (typeof window.__seek==='function') await window.__seek(t)
        else for (const animation of document.getAnimations()) {
          animation.pause()
          animation.currentTime=t*1000
        }
      },i/fps)
      await settle(page)
      for (const frame of page.frames()) {
        const result=await inspect(frame)
        errors.push(...result.errors)
        for (const item of result.review) review.add(item)
      }
      if (errors.length) throw Error('Frame '+i+' '+errors.join('\n'))
      await page.screenshot({path:join(temp,String(i).padStart(7,'0')+'.png')})
    }
    if (review.size) console.warn([...review])
  })
  const encode = gif
    ? ['-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=sierra2_4a','-loop','0']
    : ['-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart']
  const mix=audio?[...localAudio,'-i',audio.path,'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k',
    '-af','asetpts=PTS-STARTPTS,apad,atrim=duration='+seconds]:['-an']
  execFileSync('ffmpeg',['-v','error','-framerate',String(fps),'-i',join(temp,'%07d.png'),
    ...mix,'-map_metadata','-1','-map_chapters','-1',...encode,target])
  const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries',
    'stream=codec_name,width,height,nb_read_frames,duration,start_time:format=duration','-of','json',file],{encoding:'utf8'}))
  function verify(file) {
    const {streams,format:meta}=probe(file)
    const s=streams[0]
    if (audio && (streams[1]?.codec_name!=='aac' || Math.abs(Number(streams[1].start_time))>.025 ||
        !(Math.abs(Number(streams[1].duration)-seconds)<.04)))throw Error('Check audio start and length')
    if (streams.length!==(audio?2:1) || s.codec_name!==(gif?'gif':'h264') || s.width!==width || s.height!==height ||
        Number(s.nb_read_frames)!==frames || !(Math.abs(Number(meta.duration)-seconds)<=(gif ? 0.021 : audio ? 0.035 : 0.002))) {
      throw Error('Unexpected media format, dimensions, frame count or duration '+JSON.stringify({streams,meta}))
    }
    return meta.duration
  }
  verify(target)
  await copyFile(target,destination)
  const duration=verify(resolve(destination))
  console.log(width+'×'+height,frames+' frames',duration+' seconds', (audio?'with audio ':'silent ')+format)
} finally {
  await rm(temp,{recursive:true,force:true})
}
