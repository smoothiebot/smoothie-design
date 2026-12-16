import {execFileSync} from 'node:child_process'
import {readFile,stat} from 'node:fs/promises'
import {extname,resolve} from 'node:path'

const formats={'.mp3':'mpeg','.wav':'wav','.m4a':'mp4','.aac':'aac','.flac':'flac','.ogg':'ogg'}
export const localAudio=['-protocol_whitelist','file','-format_whitelist','wav,mp3,mov,aac,flac,ogg']

export async function soundtrack(file) {
  const path=resolve(file), type=formats[extname(path).toLowerCase()]
  if(!type || !(await stat(path)).isFile())throw Error('Select a local WAV, MP3, M4A, AAC, FLAC or Ogg file')
  const result=JSON.parse(execFileSync('ffprobe',['-v','error',...localAudio,'-select_streams','a:0',
    '-show_entries','format=duration:stream=duration,codec_type','-of','json',path],{encoding:'utf8'}))
  const seconds=Number(result.streams[0]?.duration||result.format.duration)
  if(!result.streams.length || !(Number.isFinite(seconds)&&seconds>0))throw Error('Audio duration is unavailable')
  return {path,type,seconds}
}

export async function cueList(path,end) {
  if(!path)return []
  const cues=JSON.parse(await readFile(path,'utf8'))
  if(!Array.isArray(cues)||!cues.length)throw Error('Expected a nonempty JSON array of timed cues')
  const ids=new Set()
  let last=-1
  for(const cue of cues){
    if(!cue||!Number.isFinite(cue.at)||cue.at<0||cue.at<=last||cue.at>=end)
      throw Error('Cue times must increase within the cut, starting at or after zero')
    if(!/^[a-z][a-z0-9-]{0,63}$/.test(cue.id||'') || typeof cue.id!=='string' || ids.has(cue.id))
      throw Error('Use a unique lowercase id per cue')
    if(cue.caption!==undefined&&typeof cue.caption!=='string')throw Error('Captions must be text')
    ids.add(cue.id)
    last=cue.at
  }
  return cues.map(({id,at,caption=''})=>({id,at,caption}))
}
