import {readdir,readFile} from 'node:fs/promises'

const terms=text=>new Set(text.toLowerCase().normalize('NFKD').replace(/\p{Mark}/gu,'')
  .match(/[a-z0-9]+/g)?.map(w=>w.length>4?w.replace(/s$/,''):w)
  .filter(w=>!['the','and','with','from','for','how','use','when','this','that','what','into','design','a','to','on','in'].includes(w)))
const query=terms(process.argv.slice(2).join(' '))
if(!query.size)throw Error('Supply a search, for example node scripts/ideas.mjs "print map"')
const keys=[...query]
const phrases=keys.slice(1).map((key,i)=>keys[i]+' '+key)
const results=[]
for(const group of ['directions','principles','fidelity']){
  const folder=new URL('../references/'+group+'/',import.meta.url)
  for(const file of (await readdir(folder)).sort()){
    if(!file.endsWith('.md')||file==='index.md')continue
    const lines=(await readFile(new URL(file,folder),'utf8')).split('\n')
    for(let i=0;i<lines.length;i++){
      if(!lines[i].startsWith('## '))continue
      const title=lines[i].slice(3).replace(/^\[([^\]]+)\]\(.+\)$/,'$1')
      let j=i+1
      while(j<lines.length&&!lines[j].startsWith('## '))j++
      const body=lines.slice(i+1,j).join(' ').trim()
      const heading=terms(title),words=terms(body)
      let score=0
      for(const word of query)score+=heading.has(word)?4:words.has(word)?2:0
      const prose=(title+' '+body).toLowerCase().replace(/[^a-z0-9]+/g,' ').split(' ').map(w=>w.length>4?w.replace(/s$/,''):w).join(' ')
      for(const pair of phrases)if((' '+prose+' ').includes(' '+pair+' '))score+=6
      if(score)results.push({title,score,group,file,line:i+1,body})
    }
  }
}
const scene=new URL('../references/scene/',import.meta.url)
const phrase=process.argv.slice(2).join(' ').trim().toLowerCase()
for(const file of (await readdir(scene)).sort()){
  if(!file.endsWith('.md')||file==='index.md')continue
  const lines=(await readFile(new URL(file,scene),'utf8')).split('\n')
  for (let i=0;i<lines.length;i++){
    if(!lines[i].startsWith('| ')||lines[i].startsWith('| Choice')||lines[i].startsWith('| ---'))continue
    const [,heading,build,check]=lines[i].split('|').map(s=>s.trim())
    const title=terms(heading), prose=terms(build+' '+check)
    const common=keys.filter(k=>title.has(k)||prose.has(k)).length
    if(common<Math.min(keys.length,2))continue
    const score=common*2+keys.filter(k=>title.has(k)).length*4+
      (heading.toLowerCase().split(/, (?![^()]*\))/).includes(phrase)?40:heading.toLowerCase().includes(phrase)?20:0)
    results.push({score,title:heading,body:build+' '+check,group:'scene',file,line:i+1})
  }
}
for(const group of ['directions','principles','fidelity','scene']){
  const best=results.filter(r=>r.group===group).sort((a,b)=>b.score-a.score).slice(0,group==='scene'?3:4)
  for(const r of best)console.log('references/'+r.group+'/'+r.file+'#L'+r.line+'  '+r.title+'\n  '+(group==='scene'?r.body:r.body.split(/(?<=[.!?])\s/)[0]))
}
if(!results.length)console.log('Try a shorter search or open references/directions/index.md')
