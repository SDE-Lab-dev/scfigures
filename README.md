<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img src=".github/assets/logo-light.svg" alt="scFigures" height="64">
  </picture>
</h1>

Make figures similar to those in single-cell RNA-seq papers, from public data and code.

**Site:** https://scfigures.sde-lab.com/ · [日本語](README.ja.md)

[![CI](https://img.shields.io/github/actions/workflow/status/SDE-Lab-dev/scfigures/ci.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/github/actions/workflow/status/SDE-Lab-dev/scfigures/deploy.yml?branch=main&label=deploy&logo=githubactions&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/actions/workflows/deploy.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fscfigures.sde-lab.com&label=website&up_message=online)](https://scfigures.sde-lab.com)
[![Code license: MIT](https://img.shields.io/badge/code-MIT-2563eb)](LICENSE)
[![Content license: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-ef9421?logo=creativecommons&logoColor=white)](LICENSE-CONTENT)

[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25824198-1682d4)](https://doi.org/10.5281/zenodo.25824198)
[![Figures](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fscfigures.sde-lab.com%2Fdata%2Findex.json&query=%24.collections.figures.count&label=figures&color=7c3aed)](https://scfigures.sde-lab.com)
[![Papers](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fscfigures.sde-lab.com%2Fdata%2Findex.json&query=%24.collections.papers.count&label=papers&color=db2777)](https://scfigures.sde-lab.com)
[![Methods](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fscfigures.sde-lab.com%2Fdata%2Findex.json&query=%24.collections.methods.count&label=methods&color=0891b2)](https://scfigures.sde-lab.com/methods/)
[![MCP server](https://img.shields.io/badge/MCP-server-000000?logo=modelcontextprotocol&logoColor=white)](https://scfigures.sde-lab.com/about/#mcp)
[![English and Japanese](https://img.shields.io/badge/language-English%20%7C%20%E6%97%A5%E6%9C%AC%E8%AA%9E-16a34a)](https://scfigures.sde-lab.com/ja/)

[![R](https://img.shields.io/badge/R-276DC3?logo=r&logoColor=white)](content/workflows)
[![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)](content/workflows)
[![Seurat](https://img.shields.io/badge/Seurat-1f9e89)](content/workflows)
[![Scanpy](https://img.shields.io/badge/Scanpy-f59e0b)](content/workflows)
[![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.3-5FA04E?logo=nodedotjs&logoColor=white)](package.json)

[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4?logo=github&logoColor=white)](CONTRIBUTING.md)
[![Open issues](https://img.shields.io/github/issues/SDE-Lab-dev/scfigures?label=issues&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/issues)
[![Open pull requests](https://img.shields.io/github/issues-pr/SDE-Lab-dev/scfigures?label=pull%20requests&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/pulls)
[![Last commit](https://img.shields.io/github/last-commit/SDE-Lab-dev/scfigures?label=last%20commit&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/commits/main)
[![Contributors](https://img.shields.io/github/contributors/SDE-Lab-dev/scfigures?label=contributors&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/graphs/contributors)
[![Stars](https://img.shields.io/github/stars/SDE-Lab-dev/scfigures?label=stars&logo=github&logoColor=white&color=facc15)](https://github.com/SDE-Lab-dev/scfigures/stargazers)

Pick a figure, and the site shows which public data it uses, the steps and code that make a similar one, and how the result differs from the original. You can also browse by analysis method and see which papers used it, with quotes from their Methods.

## Use it from an AI assistant (MCP)

```bash
claude mcp add scfigures -- npx -y https://scfigures.sde-lab.com/scfigures-mcp.tgz
```

The server has two tools, `search_figures` and `get_analysis_code`. It only reads the site: it does not run code or send your data. Setup for other apps is on the [about page](https://scfigures.sde-lab.com/about/#mcp).

## Develop

Requires Node.js 20.3 or later.

```bash
npm install
npm run dev      # http://localhost:4321/ (Japanese: /ja/)
npm run check    # types, build and tests; run before opening a pull request
```

The site is static (Astro). All content is YAML in `content/`, one file per item, and pages, JSON, CSV and the MCP server are generated from it.

| Path | Contents |
|---|---|
| `content/guides/` | How to make each figure: summary, differences, image, run record |
| `content/workflows/` | Data, steps and code |
| `content/figures/`, `papers/`, `usages/`, `methods/`, `tools/`, `datasets/` | Figures, papers, which paper used which method, and so on |
| `content/en/` | English for the Japanese text in `content/` |
| `src/` | Pages and components |
| `mcp/` | MCP server |
| `tests/` | Checks on the build output |

## Contribute

New figures, corrections and code improvements are welcome. Fork the repository and open a pull request; see [CONTRIBUTING.md](CONTRIBUTING.md). To suggest a figure without writing code, [open an issue](https://github.com/SDE-Lab-dev/scfigures/issues/new/choose).

## Notes on the content

Summaries, translations and code are mostly written by AI, and most have not been reviewed by a person. The figures made here are similar to the originals, not identical. Provided for research and education; not for medical decisions.

## Cite

Cite scFigures as <https://doi.org/10.5281/zenodo.25824198>, which always points to the latest version. Each release also has its own DOI on Zenodo. Citation information is in [CITATION.cff](CITATION.cff), which GitHub shows as "Cite this repository". Please also cite the original paper and dataset of each figure you use.

## License

- Code, including the analysis code in `content/workflows/`: [MIT](LICENSE)
- Text in `content/` and images in `public/made/`: [CC BY 4.0](LICENSE-CONTENT)
- Original figures in `public/figures/panel/` and quotes from papers: not covered by the above. See [NOTICE.md](NOTICE.md)
