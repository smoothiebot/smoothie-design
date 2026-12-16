import * as React from 'react'
import {Handset,Signal,truncate} from './frame-kit.jsx'

function SystemKeys({mode}) {
  if (mode==='buttons') return (
    <div style={{display:'grid',placeItems:'center',height:46}}>
      <svg viewBox="0 0 200 24" width="60%" height="24" fill="currentColor" opacity=".76">
        <path d="M9 12 23 4v16Z"/>
        <circle cx="100" cy="12" r="8"/>
        <rect x="176" y="5" width="14" height="14" rx="2"/>
      </svg>
    </div>
  )
  if (mode!=='gesture') return null
  return <div style={{height:23,display:'grid',placeItems:'center'}}>
    <span style={{width:'30%',height:4,backgroundColor:'currentColor',opacity:.7,borderRadius:2}}/>
  </div>
}

export function AndroidFrame(props) {
  const {time='9:41',battery=100,navStyle='gesture',children,darkMode=false,width=412,height=892}=props
  const top=(
    <div style={{display:'grid',gridTemplateColumns:'1fr 14px 1fr',alignItems:'center',paddingInline:20,height:36}}>
      <span style={truncate}>{time}</span>
      <span style={{width:14,height:14,borderRadius:14,background:'#080808',boxShadow:'inset 0 0 0 4px #000'}}/>
      <span style={{justifySelf:'end',display:'inline-flex'}}><Signal percent={battery} label/></span>
    </div>
  )
  return <Handset {...{top,darkMode,width,height}} curve={27} bottom={<SystemKeys mode={navStyle}/>}>
    {children}
  </Handset>
}
