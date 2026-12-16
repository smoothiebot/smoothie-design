import {execFileSync} from 'node:child_process'
import {copyFile,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {extname,join,resolve} from 'node:path'
import {inspect,session,settle,withBrowser} from './browser.mjs'

const [input,destination,...args]=process.argv.slice(2)
const [seconds,width,height,fps]=args.map(Number)
const format=extname(destination || '').toLowerCase()
const frames=Math.round(seconds*fps)
if (!input || !['.mp4','.gif'].includes(format) || args.length!==4 ||
  ![width,height,fps,frames].every(n=>Number.isSafeInteger(n)&&n>0) ||
  Math.abs(frames-seconds*fps)>1e-6) {
  throw Error('node scripts/motion.mjs INPUT.html OUTPUT.mp4|OUTPUT.gif SECONDS WIDTH HEIGHT FPS (whole frame count)')
}
const gif=format==='.gif'
if (!gif && (width%2 || height%2)) throw Error('Use even dimensions for YUV 4:2:0')
if (gif && fps>50) throw Error('Choose a GIF frame rate at or below 50 for centisecond timing')
for (const name of ['ffmpeg','ffprobe']) execFileSync(name,['-version'],{stdio:'ignore'})
const temp=await mkdtemp(join(tmpdir(),'motion-'))
const target=join(temp,'render'+format)
try {
  await withBrowser(async browser => {
    const {page,open,errors}=await session(browser,input,{width,height})
    await page.addInitScript(()=>{
      window.__recording=true
      window.__seekRender=true
    })
    await open()
    const custom = await page.evaluate(()=>typeof window.__seek==='function')
    if (!custom && !await page.evaluate(()=>document.getAnimations().length)) {
      await page.waitForFunction(()=>typeof window.__seek==='function')
    }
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
  execFileSync('ffmpeg',['-v','error','-framerate',String(fps),'-i',join(temp,'%07d.png'),'-map_metadata','-1','-an',...encode,target])
  const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-count_frames','-show_entries',
    'stream=codec_name,width,height,nb_read_frames:format=duration','-of','json',file],{encoding:'utf8'}))
  function verify(file) {
    const {streams,format:meta}=probe(file)
    const s=streams[0]
    if (streams.length!==1 || s.codec_name!==(gif?'gif':'h264') || s.width!==width || s.height!==height ||
        Number(s.nb_read_frames)!==frames || !(Math.abs(Number(meta.duration)-seconds)<=(gif ? 0.021 : 0.002))) {
      throw Error('Unexpected media format, dimensions, frame count or duration '+JSON.stringify({streams,meta}))
    }
    return meta.duration
  }
  verify(target)
  await copyFile(target,destination)
  const duration=verify(resolve(destination))
  console.log(width+'×'+height,frames+' frames',duration+' seconds', 'silent '+format)
} finally {
  await rm(temp,{recursive:true,force:true})
}
