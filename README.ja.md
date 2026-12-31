# scFigures

シングルセル RNA-seq の論文と似た図を、公開データとコードで作るためのサイトです。

**サイト:** https://scfigures.sde-lab.com/ja/ · [English](README.md)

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

要約、英訳、コードの多くは AI が作成し、その多くは人が確認していません。このサイトで作った図は、原著と似た図であって同じ図ではありません。研究と教育のためのもので、医療上の判断には使えません。

## ライセンス

- コード（`content/workflows/` の解析コードを含む）: [MIT](LICENSE)
- `content/` の文章と `public/made/` の画像: [CC BY 4.0](LICENSE-CONTENT)
- `public/figures/panel/` の原著の図と、論文からの引用文: 上のライセンスの対象外。[NOTICE.md](NOTICE.md) を参照
