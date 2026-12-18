// Binary relevance. Rankings are ordered from most to least relevant.
export function evaluate(rows, k = 5) {
  if (!Number.isInteger(k) || k < 1 || k > 1000) throw Error('Choose an integer K between 1 and 1000.')
  if (!Array.isArray(rows) || !rows.length) throw Error('Expected a nonempty array of queries.')
  const seen = new Set()
  const valid = id => typeof id === 'string' && id.trim().length > 0
  const discount = Array.from({length:k}, (_,i) => 1 / Math.log2(i + 2))
  const queries = rows.map((row, i) => {
    if (!valid(row?.query) || seen.has(row.query)) throw Error('Row '+(i+1)+' needs a unique query name.')
    seen.add(row.query)
    for (const key of ['relevant','baseline','candidate']) {
      const a = row[key]
      if (!Array.isArray(a) || a.some(id=>!valid(id)) || new Set(a).size !== a.length)
        throw Error('Row '+(i+1)+': '+key+' must contain distinct nonempty string IDs.')
    }
    const gold = new Set(row.relevant)
    if (!gold.size) throw Error('Row '+(i+1)+' has no relevance labels.')
    const ideal = discount.slice(0,gold.size).reduce((a,b)=>a+b,0)
    function score(ranking) {
      let hits=0, mrr=0, gain=0
      ranking.slice(0,k).forEach((id,j)=>{
        if (!gold.has(id)) return
        hits++
        if (!mrr) mrr = 1/(j+1)
        gain += discount[j]
      })
      return {ndcg:gain/ideal, recall:hits/gold.size, mrr}
    }
    const baseline=score(row.baseline), candidate=score(row.candidate)
    return {query:row.query, baseline, candidate, delta:candidate.ndcg-baseline.ndcg}
  })
  function mean(side) {
    return Object.fromEntries(['ndcg','recall','mrr'].map(key=>
      [key, queries.reduce((sum,q)=>sum+q[side][key],0)/queries.length]))
  }
  return {k,baseline:mean('baseline'),candidate:mean('candidate'),queries:queries.sort((a,b)=>a.delta-b.delta)}
}
