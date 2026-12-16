import * as React from 'react'
import {Desktop,Lights,truncate} from './frame-kit.jsx'

export function BrowserWindow(props) {
  const {children,showTrafficLights=true,title='New Tab',url='',width=1200,height=800,darkMode=false}=props
  const tab=darkMode?'#35383e':'#fafbfd'
  const trim=darkMode?'#22252b':'#e2e6ed'
  const bar=(
    <div style={{backgroundColor:tab}}>
      <div style={{display:'flex',alignItems:'center',gap:6,backgroundColor:trim,paddingTop:6}}>
        {showTrafficLights?<Lights/>:<span/>}
        <div style={{...truncate,display:'flex',gap:8,alignItems:'center',borderRadius:'10px 10px 0 0',
          height:34,width:215,backgroundColor:tab,paddingInline:12}}>
          <svg width="14" height="14" viewBox="0 0 18 18" stroke="currentColor" fill="none" style={{flexShrink:0}}>
            <circle cx="9" cy="9" r="8"/><ellipse cx="9" cy="9" rx="4" ry="8"/><path d="M1 9H17"/>
          </svg>
          <span style={truncate}>{title}</span>
        </div>
        <span style={{fontSize:18,paddingInline:7}}>+</span>
      </div>
      <div style={{display:'flex',gap:12,padding:'7px 13px',alignItems:'center'}}>
        <svg width="78" height="16" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinecap="round">
          <path d="M2 8h12M8 2l-6 6 6 6m24-6h12m-6-6 6 6-6 6" opacity=".66"/>
          <path d="M74 6a6 6 0 1 0-1 6m1-10v4h-4"/>
        </svg>
        <span style={{...truncate,flex:1,background:trim,padding:'6px 13px',borderRadius:26}}>{url}</span>
        <span style={{fontWeight:700}}>⋮</span>
      </div>
    </div>
  )
  return <Desktop {...{width,height,darkMode,bar}}>{children}</Desktop>
}
