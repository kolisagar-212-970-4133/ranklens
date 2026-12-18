import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {evaluate} from './metrics.mjs'
const q={query:'a',relevant:['x','y'],baseline:['x','y'],candidate:['z','x']}
test('ideal ranking and discount at rank 2',()=>{
  const r=evaluate([q],2)
  assert.deepEqual(r.baseline,{ndcg:1,recall:1,mrr:1})
  assert.equal(r.candidate.mrr,.5)
  assert.equal(r.candidate.recall,.5)
  assert.ok(Math.abs(r.candidate.ndcg-0.3868528072)<1e-9)
})
test('K truncates the ranking but recall keeps its full denominator',()=>{
  const r=evaluate([q],1)
  assert.equal(r.baseline.recall,.5)
  assert.equal(r.baseline.ndcg,1)
  assert.equal(r.candidate.mrr,0)
})
test('macro averaging, empty list and worst first',()=>{
  const r=evaluate([{...q,query:'b',candidate:q.baseline,baseline:[]},q])
  assert.equal(r.baseline.mrr,.5)
  assert.equal(r.queries[0].query,'a')
})
for(const [label,rows] of Object.entries({empty:[],repeated:[q,q],unjudged:[{...q,relevant:[]}],duplicate:[{...q,candidate:['x','x']}],malformed:[null]}))
  test('reject '+label,()=>assert.throws(()=>evaluate(rows)))
test('reject fractional cutoff',()=>assert.throws(()=>evaluate([q],2.3)))
test('CLI pass, regression and invalid input',()=>{
  // Use a portable fixture instead of depending on a shell pipe.
  const run=(...args)=>spawnSync(process.execPath,['check.mjs','sample.json',...args]).status
  assert.equal(run('3'),0)
  assert.equal(run('1'),1)
  assert.equal(run('1','1'),0)
  assert.equal(run('0'),2)
})
