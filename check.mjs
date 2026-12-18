import {readFileSync} from 'node:fs'
import {evaluate} from './metrics.mjs'

try {
  const [path, cutoff='3', tolerance='0'] = process.argv.slice(2)
  if (!path || !tolerance.trim() || !(+tolerance>=0 && +tolerance<=1))
    throw Error('Usage: node check.mjs file.json [k] [allowed mean nDCG drop from 0 to 1]')
  const result = evaluate(JSON.parse(readFileSync(path,'utf8')),Number(cutoff))
  console.log(JSON.stringify(result,null,2))
  if (result.baseline.ndcg-result.candidate.ndcg > +tolerance+1e-12) process.exitCode=1
} catch (error) {
  console.error(error.message)
  process.exitCode=2
}
