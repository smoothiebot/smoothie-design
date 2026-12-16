import {readFile,writeFile} from 'node:fs/promises'
import {extname} from 'node:path'
import PptxGenJS from 'pptxgenjs'
import JSZip from 'jszip'
import {PDFDocument} from 'pdf-lib'
import {withBrowser, session, settle, inspect, marks} from './browser.mjs'

const [input, destination] = process.argv.slice(2)
const format = extname(destination || '').toLowerCase()
if (!input || !['.pdf','.pptx'].includes(format)) throw Error('node scripts/slides.mjs INPUT.html OUTPUT.pdf|OUTPUT.pptx')

function extract() {
  function color(value) {
    if (value === 'rgba(0, 0, 0, 0)') return null
    const m = value.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
    if (!m) throw Error('Use opaque sRGB colors for editable export. Found ' + value)
    return m.slice(1).map(n => Number(n).toString(16).padStart(2,'0')).join('')
  }
  const sheets = [...document.querySelectorAll('[data-slide]')]
  if (!sheets.length) throw Error('Use data-slide on each PowerPoint page')
  return sheets.map((sheet,idx) => {
    const b = sheet.getBoundingClientRect()
    const fail = why => { throw Error('Slide ' + (idx+1) + ' ' + why) }
    if (!b.width || !b.height || sheet.scrollWidth > sheet.clientWidth+1 || sheet.scrollHeight > sheet.clientHeight+1)
      fail('has no area or overflows')
    const paper = getComputedStyle(sheet)
    if (paper.backgroundImage !== 'none') fail('needs a solid background')
    const objects = [...sheet.children].map(el => {
      const cs = getComputedStyle(el)
      const box = el.getBoundingClientRect()
      const type = el.dataset.pptx
      if (!['text','rect','ellipse','image'].includes(type)) fail('needs a supported data-pptx on each child')
      if (cs.transform !== 'none' || cs.backgroundImage !== 'none' || cs.opacity !== '1' || cs.boxShadow !== 'none' ||
        cs.visibility !== 'visible' || parseFloat(cs.borderWidth)>0 || cs.zIndex!=='auto') fail('uses unsupported effects or stacking')
      if (!box.width || !box.height || box.left < b.left-0.5 || box.top < b.top-0.5 ||
          box.right > b.right+0.5 || box.bottom > b.bottom+0.5) fail('has an object outside its bounds')
      const pos = {x:(box.x-b.x)/96, y:(box.y-b.y)/96, w:box.width/96, h:box.height/96}
      const bg = color(cs.backgroundColor)
      if (type === 'text') {
        if (el.children.length || !el.innerText.trim() || el.scrollWidth > el.clientWidth+1 ||
          el.scrollHeight > el.clientHeight+1 || bg || ['Top','Right','Left','Bottom'].some(k => parseFloat(cs['padding'+k]))) {
          fail('needs plain unpadded text in a transparent box with room to fit')
        }
        const align = ({start:'left',end:'right'})[cs.textAlign] || cs.textAlign
        const options = {fontFace:cs.fontFamily.split(',')[0].replace(/["']/g,'').trim(),
          fontSize:parseFloat(cs.fontSize)*.75,bold:Number(cs.fontWeight)>=600,italic:cs.fontStyle==='italic',
          color:color(cs.color),align,margin:0,valign:'top',paraSpaceAfter:0,paraSpaceBefore:0,
          charSpacing:(parseFloat(cs.letterSpacing)||0)*.75}
        return {type,pos,options,text:el.innerText}
      }
      if (type === 'image') {
        if (!/^data:image\/(jpeg|png);base64,/.test(el.src) || !el.naturalWidth) fail('needs a complete embedded PNG or JPEG')
        if (Math.abs(box.width/box.height-el.naturalWidth/el.naturalHeight)>.01) fail('image aspect ratio differs from its box')
        return {type,pos,data:el.src,altText:el.alt}
      }
      if (!bg || el.textContent.trim() || el.children.length) fail('needs a flat, filled shape')
      return {type,pos,bg}
    })
    if (!objects.length || [...sheet.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())) fail('missing an editable object')
    return {width:b.width,height:b.height,bg:color(paper.backgroundColor)||'FFFFFF',objects}
  })
}

async function makeSlides(pages,title) {
  const pptx = new PptxGenJS()
  pptx.author = ''
  pptx.company = ''
  pptx.title = title
  pptx.subject = ''
  const {width,height} = pages[0]
  pptx.defineLayout({name:'PAGE',width:width/96,height:height/96})
  pptx.layout='PAGE'
  for (const p of pages) {
    if (p.width!==width || p.height!==height) throw Error('PowerPoint requires a common page size')
    const slide = pptx.addSlide()
    slide.background={color:p.bg}
    for (const obj of p.objects) {
      if (obj.type==='text') slide.addText(obj.text,{...obj.pos,...obj.options})
      else if (obj.type==='image') slide.addImage({data:obj.data,altText:obj.altText,...obj.pos})
      else slide.addShape(pptx.ShapeType[obj.type],{...obj.pos,fill:{color:obj.bg},line:{type:'none',color:obj.bg,transparency:100}})
    }
  }
  const buffer = await pptx.write({outputType:'nodebuffer'})
  const zip = await JSZip.loadAsync(buffer,{checkCRC32:true})
  const files = zip.file(/^ppt\/slides\/slide\d+\.xml$/)
  if (files.length !== pages.length) throw Error('Unexpected slide count')
  let count=0
  for (const [i,p] of pages.entries()) {
    const xml = await zip.file('ppt/slides/slide'+(i+1)+'.xml').async('string')
    const runs = [...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map(m=>m[1])
    const text = runs.join('').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&apos;',"'").replaceAll('&quot;','"').replaceAll('&amp;','&')
    const expected = p.objects.filter(o=>o.type==='text').map(o=>o.text).join('')
    if (marks.test(text) || text.replace(/\s/g,'') !== expected.replace(/\s/g,'')) throw Error('Inspect native slide text on slide '+(i+1))
    count += runs.length
  }
  console.log(pages.length+' slides, '+count+' editable text runs')
  return buffer
}

await withBrowser(async browser => {
  const {page,open,errors}=await session(browser,input,{width:1440,height:960})
  await page.addInitScript(()=>{window.__paper=true})
  await open()
  const count=await page.locator('[data-slide]').count()
  if (format==='.pdf') {
    await page.emulateMedia({media:'print'})
    if (count) {
      const [w,h]=await page.locator('[data-slide]').first().evaluate(el=>[el.offsetWidth,el.offsetHeight])
      await page.addStyleTag({content:'@page { size:'+w+'px '+h+'px; margin:0 } html,body{margin:0!important;padding:0!important} [data-slide]{break-inside:avoid;break-after:page}'})
    }
    await settle(page)
  }
  const checks = await inspect(page.mainFrame())
  errors.push(...checks.errors.filter(s=>!s.startsWith('Horizontal page overflow')))
  if (checks.review.length) console.warn(checks.review)
  if (errors.length) throw Error(errors.join('\n'))
  let output
  if (format==='.pptx') output=await makeSlides(await page.evaluate(extract),await page.title())
  else {
    const bytes=await page.pdf({printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false,tagged:true})
    const pdf=await PDFDocument.load(bytes,{updateMetadata:false})
    if (!pdf.getPageCount() || (count && pdf.getPageCount()!==count)) throw Error('Check print breaks and slide dimensions')
    pdf.setCreator('')
    pdf.setProducer('')
    output=await pdf.save()
    console.log((await PDFDocument.load(output,{updateMetadata:false})).getPageCount()+' PDF pages')
  }
  if (errors.length) throw Error(errors.join('\n'))
  await writeFile(destination,output)
  if (!(await readFile(destination)).equals(output)) throw Error('File verification failed')
})
