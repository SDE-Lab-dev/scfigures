# Contributing

[日本語](CONTRIBUTING.ja.md)

Issues and pull requests can be in English or Japanese.

## How changes get in

1. Fork the repository and create a branch in your fork.
2. Make the change and run `npm run check`.
3. Open a pull request against `main` and fill in the template.
4. CI runs on the pull request. For your first contribution, a maintainer has to start it.
5. The maintainer reviews and merges. Only the maintainer can merge, and nobody pushes to `main` directly.
6. After merging, the site is updated automatically.

For a large change, open an issue first so that we can agree on the direction. For a new figure, check the [open issues](https://github.com/SDE-Lab-dev/scfigures/issues) so that two people do not work on the same one.

## Add a figure

If you use Claude Code, the skill `/add-figure` walks through these steps.

1. **Check the rights.** The paper must be CC BY or CC0, and the panel must not include material from other owners. If you are not sure, do not add it; open an issue instead.
2. **Add the paper**, if it is new: `npm run paper:fetch -- <DOI> <paper-id>` writes a draft. Fill in the empty fields.
3. **Add the usage** in `content/usages/<paper-id>--<method-id>.yaml`, with a quote from the Methods. Only add methods that the authors applied to their own data.
4. **Add the figure** in `content/figures/<figure-id>.yaml`, then run `npm run figure:fetch -- <figure-id>` and check the cropped panel.
5. **Write the workflow** in `content/workflows/<workflow-id>.yaml`. The code must download the public data itself and end by drawing the figure.
6. **Run the code** exactly as it is written in the file. Set `executedAsIs: true` only if you did.
7. **Write the guide** in `content/guides/<figure-id>.yaml`, and put the image your code produced in `public/made/<figure-id>.webp`.
8. **Add translations** in `content/en/`. If you do not write Japanese, see below.
9. Run `npm run notice`, `npm run evidence:check -- <paper-id>` and `npm run check`.

Existing files are the best examples. The format is defined in `src/content.config.ts`.

### Rules for content

- Do not write results that you did not obtain by running the code.
- Describe how to make a similar figure. Do not grade the paper or say whether its results hold.
- List every difference from the original that you notice under `differences`.
- If the paper does not state a value, say so. Do not fill it in by guessing.
- Do not copy the authors' code unless its license allows it. Do not commit data.
- `review.state: reviewed` is only for content that a person has checked. AI tools must not set it.

### Languages

Text in `content/` is Japanese, and `content/en/*.yaml` maps each Japanese sentence to English. The build stops if a translation is missing, and a test fails if one is no longer used. Text in pages is written side by side as `t('English', '日本語')`.

If you do not write Japanese, use a translation tool and say so in the pull request. The maintainer will fix the wording.

## Change the site or the MCP server

- Use `L('/path/')` for internal links so that they stay in the reader's language.
- To try the MCP server against a local build, run `npm run build && npm run preview`, then `SCFIGURES_URL=http://localhost:4321 node mcp/server.mjs`.
- Avoid new dependencies unless they are really needed. The MCP server has none.

## AI assistance

You may use AI tools. You are responsible for the change: read it, run it, and say in the pull request what was written by AI. `AGENTS.md` has instructions for AI tools.

## License

By contributing, you agree that your code is released under the [MIT License](LICENSE) and your text and images under [CC BY 4.0](LICENSE-CONTENT).
