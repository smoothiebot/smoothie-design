import {constants,openSync,fstatSync,readSync,closeSync,writeFileSync} from 'node:fs'
import {PNG} from 'pngjs'

const usage='Use reduce 2|3|4 INPUT.png OUTPUT.png, compare A.png B.png or motion A.png B.png C.png'
const invalid='Expected a single non-interlaced 8-bit RGB or RGBA PNG'
const signature=Buffer.from('89504e470d0a1a0a','hex')

// Bound both the file read and the decoded raster before invoking the PNG decoder.
function load(path){
  const fd=openSync(path,constants.O_RDONLY|constants.O_NONBLOCK)
  let bytes
  try{
    const info=fstatSync(fd)
    if(!info.isFile()||info.size<45||info.size>64*1024**2)throw Error('Expected a regular PNG file up to 64 MiB')
    bytes=Buffer.alloc(info.size)
    for(let offset=0;offset<info.size;){
      const count=readSync(fd,bytes,offset,info.size-offset,null)
      if(!count)throw Error('Incomplete PNG file')
      offset+=count
    }
  }finally{closeSync(fd)}
  if(!bytes.subarray(0,8).equals(signature)||bytes.readUInt32BE(8)!==13||
     bytes.toString('latin1',12,16)!=='IHDR'||bytes[24]!==8||![2,6].includes(bytes[25])||
     bytes[26]||bytes[27]||bytes[28])throw Error(invalid)
  const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20)
  if(!width||!height||width>16384||height>16384||width*height>2**25)throw Error('Unsupported PNG dimensions')
  let offset=33,chunks=0,palette=false
  while(offset+12<=bytes.length){
    const length=bytes.readUInt32BE(offset)
    const type=bytes.toString('latin1',offset+4,offset+8)
    offset+=12+length
    if(++chunks>65536||offset>bytes.length||['IHDR','acTL','fcTL','fdAT'].includes(type))throw Error(invalid)
    // Even truecolor files can contain a suggested palette.
    if(type==='PLTE'){
      if(palette||!length||length>768||length%3)throw Error(invalid)
      palette=true
    }
    if(type==='IEND'){
      if(length||offset!==bytes.length)throw Error(invalid)
      return PNG.sync.read(bytes)
    }
  }
  throw Error(invalid)
}

const linear=Array.from({length:256},(_,i)=>{
  const s=i/255
  return s<=0.04045?s/12.92:((s+0.055)/1.055)**2.4
})
const encode=v=>Math.round(255*(v<=0.0031308?12.92*v:1.055*v**(1/2.4)-0.055))

function reduce(src,n){
  if(src.width%n||src.height%n)throw Error('Both dimensions must be divisible by the reduction factor')
  const out=new PNG({width:src.width/n,height:src.height/n})
  const pixels=src.data
  for(let y=0;y<out.height;y++)for(let x=0;x<out.width;x++){
    let r=0,g=0,b=0,a=0
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const p=4*((y*n+j)*src.width+x*n+i),alpha=pixels[p+3]
      r+=linear[pixels[p]]*alpha
      g+=linear[pixels[p+1]]*alpha
      b+=linear[pixels[p+2]]*alpha
      a+=alpha
    }
    const q=4*(y*out.width+x)
    out.data[q+3]=Math.round(a/(n*n))
    if(out.data[q+3]){
      out.data[q]=encode(r/a)
      out.data[q+1]=encode(g/a)
      out.data[q+2]=encode(b/a)
    }else out.data.fill(0,q,q+3)
  }
  return PNG.sync.write(out)
}

// Measure in 8-bit display codes over both mattes. Ignore invisible RGB.
function composite(data,p,c,bg){
  return bg+Math.round((data[p+c]-bg)*data[p+3]/255)
}
function measure([a,b,c]){
  const {width,height}=a
  if([b,c].some(img=>img&&(img.width!==width||img.height!==height)))throw Error('Use matching image dimensions')
  const columns=Math.ceil(width/32)
  const tiles=new Uint32Array(columns*Math.ceil(height/32))
  let sum=0,peak=0,affected=0
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const p=4*(y*width+x)
    let signal=0
    for(let k=0;k<3;k++)for(let bg=0;bg<=255;bg+=255){
      const first=composite(a.data,p,k,bg),middle=composite(b.data,p,k,bg)
      const last=c?composite(c.data,p,k,bg):first
      signal=Math.max(signal,middle-Math.max(first,last),Math.min(first,last)-middle)
    }
    if(signal){
      affected++
      peak=Math.max(peak,signal)
      sum+=signal
      tiles[(y>>5)*columns+(x>>5)]+=signal
    }
  }
  let best=0,tile=null
  for(let i=0;i<tiles.length;i++)if(tiles[i]>best){
    best=tiles[i]
    const x=(i%columns)*32,y=Math.floor(i/columns)*32
    tile={x,y,width:Math.min(32,width-x),height:Math.min(32,height-y)}
  }
  return {mode:c?'motion':'compare',width,height,affected,mean:sum/(width*height),peak,tile}
}

try{
  const [mode,...args]=process.argv.slice(2)
  if(mode==='reduce'&&args.length===3&&/^[234]$/.test(args[0])){
    const [factor,input,output]=args
    const data=reduce(load(input),Number(factor))
    writeFileSync(output,data,{flag:'wx',mode:0o600})
  }else if((mode==='compare'&&args.length===2)||(mode==='motion'&&args.length===3)){
    console.log(JSON.stringify(measure(args.map(load))))
  }else throw Error(usage)
}catch(error){
  console.error(error.code?'PNG operation failed ('+error.code+')':error.message)
  process.exitCode=1
}
