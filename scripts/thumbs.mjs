import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {inspect,session,settle,withBrowser} from './browser.mjs'

const [source,out,px='480']=process.argv.slice(2)
const width=Number(px)
if(!source||!out||!Number.isSafeInteger(width)||width<80||width>4096)
  throw Error('node scripts/thumbs.mjs DECK.html DIRECTORY [WIDTH]')
await withBrowser(async browser=>{
  const {page,errors,open}=await session(browser,source,{width:1440,height:960})
  await page.addInitScript(()=>{window.__paper=true})
  await open()
  const pages=page.locator('[data-slide]')
  const count=await pages.count()
  if(!count)throw Error('Use one data-slide per page')
  const captures=[]
  for(let i=0;i<count;i++){
    const el=pages.nth(i)
    await el.scrollIntoViewIfNeeded()
    await settle(page)
    const report=await inspect(page.mainFrame())
    errors.push(...report.errors.filter(m=>!m.startsWith('Horizontal page overflow')))
    if(await el.evaluate(node=>node.scrollHeight>node.clientHeight+1||node.scrollWidth>node.clientWidth+1))
      errors.push('Overflow on slide '+(i+1))
    const bytes=await el.screenshot()
    const data=await page.evaluate(async ({base64,width})=>{
      const image=new Image()
      image.src='data:image/png;base64,'+base64
      await image.decode()
      const canvas=document.createElement('canvas')
      canvas.width=width
      canvas.height=Math.max(1,Math.round(width*image.height/image.width))
      const ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(image,0,0,canvas.width,canvas.height)
      return canvas.toDataURL().split(',')[1]
    },{base64:bytes.toString('base64'),width})
    captures.push(Buffer.from(data,'base64'))
  }
  if(errors.length)throw Error(errors.join('\n'))
  await mkdir(out,{recursive:true,mode:0o700})
  for(const [i,bytes] of captures.entries()){
    await writeFile(join(out,String(i+1).padStart(2,'0')+'.png'),bytes,{mode:0o600})
  }
  console.log(count+' thumbnails at '+width+'px')
})
