<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img src=".github/assets/logo-light.svg" alt="scFigures" height="64">
  </picture>
</h1>

シングルセル RNA-seq の論文と似た図を、公開データとコードで作るためのサイトです。

**サイト:** https://scfigures.sde-lab.com/ja/ · [English](README.md)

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

[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4?logo=github&logoColor=white)](CONTRIBUTING.ja.md)
[![Open issues](https://img.shields.io/github/issues/SDE-Lab-dev/scfigures?label=issues&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/issues)
[![Open pull requests](https://img.shields.io/github/issues-pr/SDE-Lab-dev/scfigures?label=pull%20requests&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/pulls)
[![Last commit](https://img.shields.io/github/last-commit/SDE-Lab-dev/scfigures?label=last%20commit&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/commits/main)
[![Contributors](https://img.shields.io/github/contributors/SDE-Lab-dev/scfigures?label=contributors&logo=github&logoColor=white)](https://github.com/SDE-Lab-dev/scfigures/graphs/contributors)
[![Stars](https://img.shields.io/github/stars/SDE-Lab-dev/scfigures?label=stars&logo=github&logoColor=white&color=facc15)](https://github.com/SDE-Lab-dev/scfigures/stargazers)

図を選ぶと、使う公開データ、似た図を作る手順とコード、原著の図と違うところが分かります。解析手法から、その手法を使った論文を探すこともできます。

## AI から使う（MCP）

```bash
claude mcp add scfigures -- npx -y https://scfigures.sde-lab.com/scfigures-mcp.tgz
```

使えるのは `search_figures`（図を探す）と `get_analysis_code`（コードを取り出す）の 2 つです。サイトを読むだけで、コードの実行やデータの送信はしません。

## 開発

Node.js 20.3 以上が必要です。

```bash
npm install
npm run dev      # http://localhost:4321/ja/
npm run check    # 型、ビルド、テスト。プルリクエストの前に実行する
```

内容はすべて `content/` の YAML にあり、1 ファイルが 1 件です。ページ、JSON、CSV、MCP はここから作られます。フォルダの一覧は [README.md](README.md#develop) にあります。

## 参加する

図の追加、誤りの訂正、コードの改善を歓迎します。フォークしてプルリクエストを出してください。手順は [CONTRIBUTING.ja.md](CONTRIBUTING.ja.md) にあります。コードを書かずに図を提案するときは [Issue](https://github.com/SDE-Lab-dev/scfigures/issues/new/choose) からどうぞ。

## 内容について

要約、英訳、コードの多くは AI が作成し、その多くは人が確認していません。このサイトで作った図は、原著と似た図であって同じ図ではありません。研究と教育のために提供しています。医療上の判断には使えません。

## 引用

scFigures の DOI は <https://doi.org/10.5281/zenodo.25824198> で、いつも最新版につながります。版ごとの DOI は Zenodo にあります。引用の書き方は [CITATION.cff](CITATION.cff) にあり、GitHub の「Cite this repository」からも取り出せます。使った図の原著とデータも、あわせて引用してください。

## ライセンス

- コード（`content/workflows/` の解析コードを含む）: [MIT](LICENSE)
- `content/` の文章と `public/made/` の画像: [CC BY 4.0](LICENSE-CONTENT)
- `public/figures/panel/` の原著の図と、論文からの引用文: 上のライセンスの対象外。[NOTICE.md](NOTICE.md) を参照
