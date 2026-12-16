import * as React from 'react'
import {Handset,Signal,truncate} from './frame-kit.jsx'

export function IosFrame(props) {
  const {
    width=393,height=852,battery=100,time='9:41',children,darkMode=false,
    showDynamicIsland=true,showHomeIndicator=true,showStatusBar=true
  }=props
  // Give both sides equal space, trading camera width for status space on compact screens.
  const aperture=showDynamicIsland
    ? 'min(122px, max(40px, calc(100% - 188px)))' : '0px'
  const top=(showStatusBar || showDynamicIsland) && (
    <div style={{display:'grid',gridTemplateColumns:'1fr '+aperture+' 1fr',alignItems:'center',
      justifyItems:'center',height:53}}>
      <span style={{...truncate,maxWidth:'85%',fontSize:15}}>{showStatusBar&&time}</span>
      <span style={{justifySelf:'stretch',height:32,borderRadius:32,
        background:'radial-gradient(circle 4px at calc(100% - 16px) 50%,#202435,#0b0c11 80%,black)'}}/>
      {showStatusBar && <Signal percent={battery}/>}
    </div>
  )
  const bottom=showHomeIndicator && (
    <div style={{height:28,display:'grid',justifyItems:'center',alignItems:'center'}}>
      <span style={{height:5,width:'min(136px,42%)',background:'currentColor',borderRadius:5}}/>
    </div>
  )
  return <Handset {...{width,height,darkMode,top,bottom}} curve={42}>{children}</Handset>
}
