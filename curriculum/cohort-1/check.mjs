import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = p => fs.readFileSync(new URL(p, import.meta.url),'utf8')
const rows = JSON.parse(read('mapping.json'))
assert.equal(rows.length,28)
assert.equal(new Set(rows.map(r=>r.lesson)).size,28)
for(const track of ['scaling-your-app','marketing-your-app']){
 const group=rows.filter(r=>r.track===track)
 assert.deepEqual(group.map(r=>r.day),Array.from({length:14},(_,i)=>i+1))
 assert.ok(JSON.parse(read('content/'+track+'/course.json')).title)
 for(const r of group){
  const raw=read('content/'+r.lesson+'.mdx')
  const meta=Object.fromEntries(raw.split('---')[1].trim().split('\n').map(line=>{
   const i=line.indexOf(':')
   return [line.slice(0,i),JSON.parse(line.slice(i+1))]
  }))
  assert.equal(meta.day,r.day)
  assert.equal(meta.title,r.title)
  assert.equal(r.gate,r.day%7===0)
  assert.ok(meta.checklist.length>=3 && meta.quiz.length)
  for(const q of meta.quiz) assert.ok(q.options[q.answer] && q.explain)
  assert.ok(raw.includes('<Section name="practical">') && raw.includes('</Section>'))
  assert.equal(meta.assets[0].file,r.asset)
  assert.ok(read('content/'+track+'/assets/'+r.asset).includes(','))
  assert.ok(read('scripts/'+track+'.md').includes(' — '+r.title))
 }
}
console.log('Verified both 14-day tracks')
