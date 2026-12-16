import * as React from 'react'

// Curves take normalized time. Overshoot belongs to the value, never to the clock.
const square = x => x*x
const smooth = x => x*x*(3-2*x)
export const Easing = Object.freeze({
  linear: Number,
  easeIn: square,
  easeOut: x => x*(2-x),
  easeInOut: x => x<=.5 ? square(x)*2 : 1-2*square(1-x),
  expoOut: x => (1-2**(-10*x))*1024/1023,
  overshoot: x => 1 + square(x-1)*(2.7*x-1),
  spring: x => 1 - Math.cos(4*Math.PI*x)*Math.exp(-5*x)*square(1-x),
  anticipation: x => x<.22 ? -.11*smooth(x/.22) : 1.11*smooth((x-.22)/.78)-.11
})

export function interpolate(value, stops, values, curve=Easing.linear) {
  if (stops.length<2 || stops.length!==values.length ||
    stops.some((s,i)=>!Number.isFinite(s)||(i>0 && s<=stops[i-1])))
    throw new RangeError('Expected matching values and increasing time points')
  const right=stops.findIndex(s=>value<s)
  if (right<0) return values.at(-1)
  if (right===0) return values[0]
  const left=right-1
  const offset=(value-stops[left])/(stops[right]-stops[left])
  const mix=curve(offset)
  return (1-mix)*values[left]+mix*values[right]
}

const Clock=React.createContext({seconds:0,length:10})
const Region=React.createContext({elapsed:0,t:0,duration:0})
export const useTime=()=>React.useContext(Clock).seconds
export const useSprite=()=>React.useContext(Region)

export function Sprite(props) {
  const {seconds,length}=React.useContext(Clock)
  const {start=0,end=length,style,children}=props
  if (!(start<=seconds && seconds<end)) return null
  const elapsed=seconds-start
  const interval={start,end,elapsed,duration:end-start,t:elapsed/(end-start)}
  return <Region.Provider value={interval}>
    <div style={{inset:0,position:'absolute',...style}}>{children}</div>
  </Region.Provider>
}

function useFit(holder,w,h) {
  const [ratio,setRatio]=React.useState(1)
  React.useLayoutEffect(()=>{
    function fit(){
      const node=holder.current
      if (node) setRatio(Math.min(node.clientWidth/w,node.clientHeight/h))
    }
    const observer=new ResizeObserver(fit)
    observer.observe(holder.current)
    fit()
    return ()=>observer.disconnect()
  },[holder,w,h])
  return ratio
}

function Transport({seconds,duration,running,onRun,onMove}) {
  const keyStyle={
    background:'#30343b',color:'white',font:'600 14px system-ui',border:'1px solid #666d77',
    borderRadius:6,minHeight:44,minWidth:58,paddingInline:10,cursor:'pointer'
  }
  return (
    <div role="group" aria-label="Playback" style={{
      padding:'6px 10px',display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',background:'#16181d',color:'#fff'
    }}>
      <button type="button" style={keyStyle} onClick={onRun}>{running?'Pause':'Play'}</button>
      <button type="button" style={keyStyle} onClick={()=>onMove(0,false)}>Restart</button>
      <span style={{font:'13px ui-monospace, monospace',fontVariantNumeric:'tabular-nums'}}>
        {seconds.toFixed(2)} / {duration.toFixed(2)} s
      </span>
      <input type="range" aria-label="Preview time" min={0} max={duration} step={Math.min(.01,duration/100)}
        style={{margin:0,flex:'1 1 88px',minWidth:0,height:36,accentColor:'#86d5b8'}}
        value={seconds} onChange={event=>onMove(event.target.valueAsNumber,true)}/>
    </div>
  )
}

export function Stage(props) {
  const {children,width=1920,height=1080,duration=10,bgColor='white',loop=true}=props
  if (![duration,width,height].every(v=>Number.isFinite(v)&&v>0))
    throw new RangeError('Stage dimensions and duration must be positive')
  const screen=typeof window==='undefined'?null:window
  const driven=!!screen?.__seekRender
  const recording=!!screen?.__recording || driven
  const holder=React.useRef(null)
  const scale=useFit(holder,width,height)
  const last=duration-Math.min(.000001,duration/1000)
  const [seconds,setSeconds]=React.useState(0)
  const [running,run]=React.useState(false)
  const [ready,setReady]=React.useState(false)
  const anchor=React.useRef(0)
  const move=React.useCallback((value,pause=true)=>{
    if (!Number.isFinite(value)) throw new RangeError('Expected time in seconds')
    const next=Math.min(last,Math.max(0,value))
    if (pause) run(false)
    anchor.current=performance.now()-next*1000
    setSeconds(next)
  },[last])

  React.useEffect(()=>{
    let mounted=true
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
    const slow=()=>{if (preference.matches && !recording) run(false)}
    preference.addEventListener('change',slow)
    Promise.resolve(document.fonts?.ready).then(()=>{
      if (!mounted) return
      move(0)
      setReady(true)
      run(!driven && (recording || !preference.matches))
    })
    return ()=>{
      mounted=false
      preference.removeEventListener('change',slow)
    }
  },[move,recording,driven])

  React.useLayoutEffect(()=>{
    if (!ready) return
    const previous={ready:window.__ready,seek:window.__seek}
    const seek=value=>{
      move(value)
      return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    }
    if (driven) window.__seek=seek
    window.__ready=true
    return ()=>{
      if (driven && window.__seek===seek) {
        if (previous.seek===undefined) delete window.__seek
        else window.__seek=previous.seek
      }
      if (previous.ready===undefined) delete window.__ready
      else window.__ready=previous.ready
    }
  },[ready,driven,move])

  React.useEffect(()=>{
    if (!running || driven) return
    let ticket
    const draw=now=>{
      const elapsed=Math.max(0,(now-anchor.current)/1000)
      if (elapsed>=duration && (!loop || recording)) {
        move(last)
        return
      }
      setSeconds(elapsed%duration)
      ticket=requestAnimationFrame(draw)
    }
    ticket=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(ticket)
  },[running,driven,recording,loop,duration,last,move])

  function toggle(){
    if (!running) move(seconds>=last?0:seconds,false)
    run(!running)
  }
  return (
    <div style={{position:'fixed',inset:0,display:'grid',gridTemplateRows:'minmax(0,1fr) auto',background:'#080a0e'}}>
      <div ref={holder} style={{position:'relative',overflow:'hidden',minWidth:0}}>
        <div style={{width,height,position:'absolute',overflow:'hidden',background:bgColor,
          left:'50%',top:'50%',translate:'-50% -50%',scale:String(scale)}}>
          <Clock.Provider value={{seconds,length:duration}}>{children}</Clock.Provider>
        </div>
      </div>
      {!recording && <Transport {...{running,seconds,duration}} onRun={toggle} onMove={move}/>}
    </div>
  )
}
