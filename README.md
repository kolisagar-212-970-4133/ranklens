# RankLens

[**Open the live dashboard ↗**](https://kolisagar-212-970-4133.github.io/ranklens/)

**Did a search change help users who only see the first result?**

RankLens compares two sets of ranked document IDs against the same human relevance labels. Run it in your browser to inspect individual regressions, or in CI to reject a drop in mean nDCG. No model key, packages or uploaded data required.

![RankLens report with two query regressions highlighted](preview.png)

## Try a counterexample

With Node.js 20+ in this directory, run the same six synthetic queries twice.

```sh
node check.mjs sample.json 3
node check.mjs sample.json 1
```

| Cutoff | Baseline nDCG | Candidate nDCG | Gate |
| --- | ---: | ---: | --- |
| 3 | 0.570 | 0.691 | Pass |
| 1 | 0.500 | 0.333 | Fail |

The candidate puts a useful result in the top three more often. It also moves the correct regional storage document from first to third. If your assistant only reads one document, an improvement at three hides a failure at one.

## Inspect your own data

Run `python -m http.server 8000 --bind 127.0.0.1` here and open [the dashboard](http://127.0.0.1:8000/). Choose **Import or edit query data** and load a local JSON array. The browser reads the file locally. You can also run `node check.mjs queries.json 5 0.01 > report.json`.

```json
[{"query":"returns","relevant":["refund"],"baseline":["faq","refund"],"candidate":["refund"]}]
```

Each query name must be unique. Use distinct, nonempty string IDs within each list. Empty rankings are allowed. Include at least one judged relevant ID per query. IDs are case sensitive. Exported reports include query names.

## Interpretation

- **nDCG@K** adds 1/log₂(rank + 1) per relevant result and divides by the best possible score at K.
- **Recall@K** divides retrieved relevant IDs by all labelled relevant IDs.
- **MRR@K** averages the reciprocal rank of the first relevant hit, with zero for a miss.

Scores are macro averages. Each query counts once. Labels are binary and unlisted IDs count as irrelevant. A small or incomplete judgement set can mislead. This measures retrieval quality only, not generated answer accuracy.

## Automation

The third argument is an absolute tolerance on mean nDCG, default 0. Exit codes are 0 for pass, 1 for regression, 2 for invalid data or arguments. Standard output contains the JSON report on pass or regression. Run `node --test test.mjs` to check the scoring and gate.

For a metric change, include a small hand-computed example and a regression test. Use fictional queries for public issues.
