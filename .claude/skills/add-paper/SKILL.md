---
name: add-paper
description: Add a single-cell RNA-seq paper and the analysis methods it used to scFigures. Use when asked to add a paper, a DOI, or a usage of a method.
---

# Add a paper

1. Choose an id: `<first author>-<year>-<topic>`, lowercase with hyphens, for example `renz-2024-single-cell-crispr`.
2. Run `npm run paper:fetch -- <DOI> <id>`. It fills in bibliographic data from Europe PMC and stops if the DOI is already registered under the same id. Also search `content/papers/` for the DOI.
3. Read the full text and fill in `heading`, `summary`, `topics`, `organisms`, `tissue`, `datasets`, `code` and `data`. Write only what the paper states. If the code or data location is not stated, use `not_stated`.
4. Add missing entries in `content/datasets/` and `content/tools/`.
5. For each method the authors applied **to their own data**, write `content/usages/<paper-id>--<method-id>.yaml`:
   - `purpose` and `procedure` in one sentence each, `parameters` as stated in the paper.
   - `evidence`: an exact quote of 20 to 300 characters, with the section. Do not fix typos in quotes.
   - Do not register methods that are only cited or discussed.
6. Add English for every Japanese sentence in `content/en/`.
7. Run `npm run evidence:check -- <paper-id>` and `npm run check`.

A paper appears on the site only after one of its figures has a guide. Continue with the `add-figure` skill.
