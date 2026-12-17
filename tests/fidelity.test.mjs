import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,readFileSync,writeFileSync,rmSync,symlinkSync} from 'node:fs'
import {PNG} from 'pngjs'

const dir=mkdtempSync(join(tmpdir(),'fidelity-'))
after(()=>rmSync(dir,{recursive:true,force:true}))
const file=name=>join(dir,name+'.png')
function store(name,bytes){
  writeFileSync(file(name),bytes)
  return file(name)
}
const image=(name,values,width=values.length/4)=>store(name,PNG.sync.write({
  width,height:values.length/(4*width),data:Buffer.from(values)
}))
const run=(...args)=>spawnSync(process.execPath,['scripts/fidelity.mjs',...args],{encoding:'utf8',timeout:10000})
function ok(...args){
  const result=run(...args)
  assert.equal(result.status,0,result.stderr)
  return result.stdout
}
const report=(...args)=>JSON.parse(ok(...args))
const black=[0,0,0,255],white=[255,255,255,255],clear=[0,0,255,0]

test('SSAA reduction averages linear light and preserves color at transparent edges',()=>{
  const row=[...black,...white,255,0,0,255,...clear]
  const src=image('source',[...row,...row],4),dest=file('result')
  ok('reduce','2',src,dest)
  const out=PNG.sync.read(readFileSync(dest))
  assert.deepEqual([out.width,out.height],[2,1])
  assert.deepEqual([...out.data],[188,188,188,255,255,0,0,128])
  for(const n of [3,4]){
    const pixels=Array(n*n).fill(clear).flat()
    ok('reduce',String(n),image('transparent'+n,pixels,n),file('out'+n))
    assert.deepEqual([...PNG.sync.read(readFileSync(file('out'+n))).data],[0,0,0,0])
  }
})

test('comparison ignores hidden RGB and locates alpha changes at a partial edge tile',()=>{
  const a=image('hidden',clear),b=image('empty',[0,0,0,0])
  assert.equal(report('compare',a,b).tile,null)
  const pixels=Array(35).fill(black).flat()
  const left=image('left',pixels)
  pixels[34*4+3]=0
  const diff=report('compare',left,image('right',pixels))
  assert.deepEqual(diff.tile,{x:32,y:0,width:3,height:1})
  assert.deepEqual([diff.affected,diff.mean,diff.peak],[1,255/35,255])
})

test('motion isolates a reversal from a steady change in either direction',()=>{
  const a=image('dark',black),b=image('gray',[80,80,80,255]),c=image('light',white)
  assert.equal(report('motion',a,b,c).affected,0)
  assert.equal(report('motion',c,b,a).affected,0)
  assert.equal(report('motion',a,c,b).peak,175)
  assert.equal(report('motion',b,a,c).peak,80)
})

test('invalid, oversized and incompatible inputs fail without overwriting files',()=>{
  const a=image('pixel',white),b=image('square',Array(4).fill(black).flat(),2)
  const original=readFileSync(a)
  const huge=Buffer.from(original)
  huge.writeUInt32BE(65536,16)
  const repeated=Buffer.concat([original.subarray(0,33),original.subarray(8)])
  const animated=Buffer.from(original)
  animated.write('acTL',37)
  for(const bad of [dir,store('huge',huge),store('repeat',repeated),store('animation',animated),
    store('short',original.subarray(0,40)),store('truncated',original.subarray(0,-4)),b]){
    assert.equal(run('compare',a,bad).status,1)
  }
  for(const args of [['2',a,file('bad')],['5',b,file('bad')],['2',b,a],['2',b,b]]){
    assert.equal(run('reduce',...args).status,1)
  }
  if(process.platform!=='win32'){
    symlinkSync(a,file('link'))
    assert.equal(run('reduce','2',b,file('link')).status,1)
  }
  assert.deepEqual(readFileSync(a),original)
})

test('a fidelity search points to the relevant rendering decision',()=>{
  const result=spawnSync(process.execPath,['scripts/ideas.mjs','subpixel jitter'],{encoding:'utf8'})
  assert.equal(result.status,0)
  assert.match(result.stdout,/references\/fidelity\/temporal-stability\.md/)
})
