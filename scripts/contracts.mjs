import {createHash} from 'node:crypto'
export const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,24)

// No text, input values or URLs in the inventory. Group by role to distinguish
// a renamed control (inspect) from a lost role or destination (repair).
export async function inventory(page){
  const all=[]
  for(const frame of page.frames()){
    const tree=await frame.locator('body').ariaSnapshot()
    for(const line of tree.split('\n')){
      const m=line.match(/^\s*- (button|textbox|searchbox|spinbutton|slider|switch|checkbox|radio|option|menuitem|combobox|link|tab|heading|navigation|listbox|form|dialog|alertdialog|main|region)\b(?: "((?:[^"\\]|\\.)*)")?/)
      if(!m)continue
      const role=m[1], label=m[2]||''
      // A count, price, time or date can change without changing the control.
      all.push({role,name:digest(label.replace(/\d+(?:[.,:/]\d+)*/g,'#').trim())})
    }
    const attrs=await frame.evaluate(()=>{
      const list=[]
      for(const e of document.querySelectorAll('a[href],input,textarea,select,form,button,[role=button],[onclick],[onchange],[onsubmit],[data-testid]')){
        if(!e.getClientRects().length || getComputedStyle(e).visibility==='hidden')continue
        for(const event of ['click','change','submit']){
          if(e.hasAttribute('on'+event))list.push(['inline-'+event,e.localName])
        }
        if(e.matches('button,input,select,textarea,[role=button]')&&!e.matches(':disabled,[aria-disabled=true]'))
          list.push(['enabled',e.getAttribute('role')||e.localName])
        if(e.hasAttribute('data-testid'))list.push(['test-id',e.dataset.testid])
        if(e.matches('a[href]'))list.push(['destination',e.getAttribute('href')])
        if(e.matches('form'))list.push(['submission',[e.method,e.getAttribute('action')]])
        if(e.matches('input,textarea,select'))list.push(['field',[e.type,e.name,e.required,e.multiple]])
      }
      return list
    })
    for(const [role,value] of attrs)all.push({role,name:digest(JSON.stringify(value))})
  }
  return all
}

export function losses(before,after){
  const errors=[],review=[]
  const buckets=list=>{
    const map=new Map()
    for(const {role,name} of list){
      if(!map.has(role))map.set(role,[])
      map.get(role).push(name)
    }
    return map
  }
  const next=buckets(after)
  for(const [role,items] of buckets(before)){
    const remaining=[...(next.get(role)||[])]
    const lost=items.length-remaining.length
    let missing=0
    for(const name of items){
      const index=remaining.indexOf(name)
      if(index<0)missing++
      else remaining.splice(index,1)
    }
    if(!missing)continue
    if(role.startsWith('inline-')){
      review.push(missing+' changed '+role+' target(s). Verify replacement behavior.')
      continue
    }
    const strict=['destination','submission','field','test-id','enabled'].includes(role)
    if(strict||lost>0)errors.push((strict?missing:lost)+' missing or changed '+role+' item(s)')
    if(!strict&&missing>Math.max(0,lost)) review.push((missing-Math.max(0,lost))+' changed '+role+' name(s)')
  }
  return {errors,review}
}
