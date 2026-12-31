# Instructions for AI tools

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. The rules for content there apply to you.

## Commands

- `npm run check`: types, build and tests. Must pass before you say a change is done.
- `npm run build && npm test`: faster loop while editing content.
- `npm run evidence:check -- <paper-id>`: checks quotes against the paper (network).
- `npm run notice`: updates NOTICE.md after adding a figure.

## Must not

- Set `review.state: reviewed`. Only a person does that.
- Write a run, number or image that did not come from running the code in the workflow file.
- Edit `executedAsIs: true` code without running it again. If you change the code, run it or set `executedAsIs: false`.
- Add a figure whose license is not CC BY or CC0, or whose rights are unclear.
- Commit data files, credentials, or absolute paths from your machine.
- Merge pull requests or push to `main`.

## Things that are easy to miss

- Changing one character of Japanese text in `content/` also requires changing its key in `content/en/`.
- Text on pages describes how to make a similar figure. A test rejects words that grade the paper, such as "reproduced" or "verified".
- `content/guides/<id>.yaml` must have the same id as the figure.
- YAML values that contain `: ` or start with a special character need quotes.
- Every file listed in `inputs` must be used by the code.

## Skills

`.claude/skills/` has `add-figure`, `add-paper` and `review-pr`.
