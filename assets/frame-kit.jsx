import * as React from 'react'

// Keep hardware outside the app's scrollport. Nothing in the trim is interactive.
const ui = 'system-ui, sans-serif'

export function Signal({percent, label}) {
  const level = Math.round(Math.max(0, Math.min(100, Number(percent) || 0)))
  return (
    <span style={{display:'inline-flex', gap:4, alignItems:'center', fontSize:11}}>
      <svg width="66" height="16" viewBox="0 0 66 16" fill="currentColor">
        <g stroke="currentColor" strokeLinecap="round">
          {[4,7,10,13].map((n,i)=>
            <path key={n} d={'M'+(2+i*4)+' 13V'+(15-n)} strokeWidth="2.6"/>)}
          <path d="M21 6 Q29 -1 37 6 M24 9 Q29 4.4 34 9 M27 12 Q29 10 31 12" fill="none" strokeWidth="2.2"/>
        </g>
        <rect x="42" y="2.5" width="21" height="11" rx="3" stroke="currentColor" opacity=".65" fill="none"/>
        <path d="M64 6q3 2 0 4" opacity=".65"/>
        <rect x="43.5" y="4" width={18*level/100} height="8" rx="1.5"/>
      </svg>
      {label && level+'%'}
    </span>
  )
}

export function Handset({width,height,darkMode,curve,top,bottom,children}) {
  const display = darkMode ? '#101114' : '#fff'
  return (
    <div style={{
      display:'inline-grid', verticalAlign:'top', padding:8,
      borderRadius:curve+8, background:'#101115',
      boxShadow:'0 0 0 1px #262932, 0 0 0 3px #868993, 0 14px 35px -12px #10182c66'
    }}>
      <div style={{
        width, height, display:'grid', overflow:'hidden', isolation:'isolate', borderRadius:curve,
        gridTemplateColumns:'minmax(0,1fr)', gridTemplateRows:'auto minmax(0,1fr) auto',
        backgroundColor:display, color:darkMode?'#fafbff':'#131518'
      }}>
        <div aria-hidden="true" style={{font:'600 14px/1 '+ui,fontVariantNumeric:'tabular-nums'}}>{top}</div>
        <Viewport>{children}</Viewport>
        <div aria-hidden="true">{bottom}</div>
      </div>
    </div>
  )
}

export function Viewport({children,width,height}) {
  return (
    <div data-viewport="" style={{
      isolation:'isolate', minHeight:0, minWidth:0, position:'relative',
      overflow:'auto', overscrollBehavior:'contain', width,height
    }}>{children}</div>
  )
}

export const truncate = {whiteSpace:'nowrap', textOverflow:'ellipsis', overflow:'hidden', minWidth:0}

export function Lights() {
  return (
    <span style={{display:'flex', alignItems:'center', gap:8, paddingInline:12}}>
      {['#fc6258','#ffbf37','#31c855'].map(fill=>
        <span key={fill} style={{
          display:'block',width:12,height:12,backgroundColor:fill,borderRadius:'50%',
          boxShadow:'inset 0 0 0 1px #0002'
        }}/>)}
    </span>
  )
}

export function Desktop({width,height,darkMode,bar,children}) {
  return (
    <div style={{
      width,display:'inline-block',verticalAlign:'top',borderRadius:13,
      overflow:'hidden',color:darkMode?'#f4f5f8':'#24262a',background:darkMode?'#191b1d':'white',
      boxShadow:'0 0 0 1px #1f242933,0 24px 62px -15px #07122852,0 3px 9px #07122829'
    }}>
      <div aria-hidden="true" style={{font:'500 13px/1.35 '+ui, borderBottom:'1px solid #80858c55'}}>{bar}</div>
      <Viewport width={width} height={height}>{children}</Viewport>
    </div>
  )
}
