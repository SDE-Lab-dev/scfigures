---
name: add-figure
description: Add a figure from a single-cell RNA-seq paper to scFigures, with code that makes a similar one from public data. Use when asked to add a figure, write a guide or workflow, or work on an issue labeled "new figure".
---

# Add a figure

Work through the steps in order. Stop and report if a step cannot be met; do not work around it.

## 1. Check that it can be added

- License of the paper is CC BY or CC0. Read the license statement in the full text, not only the database entry, and look for extra restrictions.
- The legend and the image do not credit another source for any part of the panel.
- The data needed are public without an application. Check that the processed files contain what the figure needs: RNA velocity needs spliced and unspliced counts, and perturbation analyses need guide assignments.
- Download size and memory are realistic. Note them; they go in `inputs[].size`.

If the paper is new, use the `add-paper` skill first.

## 2. Find out how the figure was made

Read the Methods, the figure legend and the authors' repository. Write down cell selection, normalization, parameters and versions. Record what is not stated instead of assuming it. Do not copy code whose license does not allow it.

## 3. Write and run the code

- One script in R or Python: download, load, compute, draw. It must run from an empty folder and skip files that are already there.
- Fix the random seed. Print cell and gene counts at each selection step and compare them with the paper.
- Draw the same kind of plot with the same grouping and order as the original.
- Put the code in `content/workflows/<workflow-id>.yaml`, split into steps. Extract it from the YAML and run exactly that text. Generated scripts are at `/workflows/<id>.R` or `.py` after a build.
- Look at the output image next to the original. If a group, gene or direction does not match, find out why before going on.

If the main message of the figure does not come out, do not add it. Open an issue with what you found.

## 4. Write the content

- `content/figures/<figure-id>.yaml`, then `npm run figure:fetch -- <figure-id>`. Look at the crop: the whole panel, and no part of the next one.
- `content/guides/<figure-id>.yaml`:
  - `intro`: from which data, how, and what the figure shows. One or two sentences.
  - `differences`: two to four sentences. Different cell numbers, missing steps, other software versions, layout.
  - `run`: date, seed and versions from the actual run, and `aiModel`, the AI model that wrote and ran the code (`none` if no AI was used).
  - `tips`: what to watch when using the code on other data.
- `public/made/<figure-id>.webp`: the image your run produced, at most 1,600 px wide.
- Japanese in `content/`, English in `content/en/`. Plain, standard scientific wording in both.

## 5. Check

```bash
npm run notice
npm run evidence:check -- <paper-id>
npm run check
```

Then open `/figures/<figure-id>/` and `/ja/figures/<figure-id>/` at desktop and phone widths.

In the pull request, state that the code was run as is, on what machine, how long it took, and what was written by AI.
