import * as React from 'react'
import {Desktop,Lights,truncate} from './frame-kit.jsx'

export function MacosWindow(props) {
  const {width=900,height=600,darkMode=false,title,children}=props
  const bar=(
    <div style={{display:'grid',alignItems:'center',gridTemplateColumns:'76px minmax(0,1fr) 76px',
      height:42,backgroundColor:darkMode?'#323337':'#f1f2f4'}}>
      <Lights/>
      <span style={{...truncate,textAlign:'center',fontWeight:600}}>{title}</span>
    </div>
  )
  return <Desktop {...{width,height,bar,darkMode}}>{children}</Desktop>
}
