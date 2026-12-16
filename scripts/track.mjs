import {readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {soundtrack,cueList} from './audio.mjs'

const [scene,mix,plan,out]=process.argv.slice(2)
if(!out?.endsWith('.html') || [scene,mix,plan].some(p=>!p||resolve(p)===resolve(out)))
  throw Error('node scripts/track.mjs SELF_CONTAINED.html MIX.wav CUES.json PRIVATE_PREVIEW.html')
const audio=await soundtrack(mix)
const cues=await cueList(plan,audio.seconds)
const html=await readFile(scene,'utf8')
const track=(await readFile(audio.path)).toString('base64')
const code=JSON.stringify(cues).replaceAll('<','\\u003c')
const setup=`<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';img-src data:;font-src data:;script-src 'unsafe-inline'">
<script>window.__recording=window.__seekRender=true;window.__cues=${code}</script>`
const inner='<!doctype html>'+setup+html.replace(/^\s*<!doctype[^>]*>/i,'')+`
<script>
addEventListener('message',event=>{
  if(event.source===parent && Number.isFinite(event.data) && typeof window.__seek==='function'){
    window.__seek(event.data)
  }
})
addEventListener('load',()=>parent.postMessage(window.__usesCues&&typeof window.__seek==='function'?'ready':'missing','*'))
</script>`
const preview=`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sound check</title>
<style>
body{margin:0;background:#19191d;color:#fff;display:grid;grid-template-rows:minmax(0,1fr) auto;height:100dvh;font:16px/1.4 system-ui}
iframe{width:100%;height:100%;border:0}
main{padding:10px;display:grid;gap:10px}
audio,input{width:100%;margin:0}
input{min-height:44px}
#silent{padding:8px 12px;background:#2e2f35}
#silent p{margin:0 0 6px}
#silent span{font-variant-numeric:tabular-nums}
output{display:block;min-height:1.4em;text-align:center}
</style>
<iframe title="Timed scene" sandbox="allow-scripts"></iframe>
<main><audio controls preload="auto" aria-label="Soundtrack" src="data:audio/${audio.type};base64,${track}"></audio>
<div id="silent" hidden>
<p role="alert">Audio unavailable here. Check picture timing silently or open this file in a browser that can play the recording.</p>
<label>Silent timeline · <span>0.00 s</span>
<input type="range" min="0" step="0.001" max="${audio.seconds}" value="0"></label></div>
<output aria-live="off">Loading scene…</output></main>
<script>
const cues=${code}
const media=document.querySelector('audio'), scene=document.querySelector('iframe')
const display=document.querySelector('output')
const silent=document.querySelector('#silent'),bar=silent.querySelector('input')
const clock=silent.querySelector('span')
let frame,ready=false,previous=-1
function draw(){
  if(!ready)return
  const time=silent.hidden?media.currentTime:bar.valueAsNumber
  if(!silent.hidden)clock.textContent=time.toFixed(2)+' s'
  scene.contentWindow.postMessage(time,'*')
  const n=cues.findLastIndex(c=>c.at<=time)
  if(n!==previous||!display.dataset.loaded){
    display.textContent=cues[n]?.caption||''
    display.dataset.loaded='true'
    previous=n
  }
}
function follow(){
  cancelAnimationFrame(frame)
  draw()
  if(silent.hidden&&!media.paused&&!media.ended)frame=requestAnimationFrame(follow)
}
for(const key of ['play','pause','seeking','seeked','loadedmetadata','ended'])media.addEventListener(key,follow)
function showTimeline(){
  if(!silent.hidden)return
  media.pause()
  bar.value=String(media.currentTime||0)
  media.hidden=true
  silent.hidden=false
  follow()
}
media.addEventListener('error',showTimeline)
bar.addEventListener('input',follow)
if(media.error)showTimeline()
addEventListener('message',e=>{
  if(e.source!==scene.contentWindow)return
  ready=e.data==='ready'
  if(ready)follow()
  else display.textContent='Use a scene that reads the cue list and exposes a seek function.'
})
scene.srcdoc=${JSON.stringify(inner).replaceAll('<','\\u003c')}
</script></html>`
await writeFile(out,preview,{mode:0o600,flag:'wx'})
console.log('Local review only. Contains the supplied audio and scene.',audio.seconds+'s',cues.length+' cues')
