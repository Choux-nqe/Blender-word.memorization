# Blender 概念辞典

Blenderとアニメーション制作を自分で学ぶために作っている、学習用のWebアプリです。

公開ページ（用語の中身はこちらで表示されます）：https://choux-nqe.github.io/Blender-word.memorization/

Blenderの教材の多くは「この手順でこう作る」という操作の説明が中心です。このアプリは操作手順ではなく、「その工程で何をしていて、なぜそうするのか」という操作自体を言語化することを目的にしています。用語は、工程の基本順に並べています。

[![用語一覧と制作工程マップ](home.png)](https://choux-nqe.github.io/Blender-word.memorization/)

[![用語の詳細](detail.png)](https://choux-nqe.github.io/Blender-word.memorization/)

## この制作物の中身

- **制作工程マップ**：基礎 → モデリング → 質感 → リギング → レイアウト → アニメーション → レンダリング・撮影 の7工程。工程を選ぶと、その工程の用語に絞り込めます。
- **用語辞典（34語）**：1語ごとに「定義／なぜ重要か／思想的な意味づけ／Blender上での具体例／初心者がやりがちな勘違い／一行ミッション／関連用語」を掲載。用語名・意味・関連語で検索できます。
- **学習済みチェック**：学習した用語に印をつけると、工程ごとの進み具合が表示されます（記録はブラウザ内に保存されます）。
- **用語クイズ**：説明文を読み、正しい用語を四択で答えるためのクイズです。工程ごとに出題範囲を選べます。

## 作成時のAI使用（AIとの協業）

- 企画と方針（操作ではなく概念を言葉で学ぶ／制作工程の順に学ぶ）は作者が決めたうえで、AIが実装しています。
- 解説文の項目構成と文案は、作者がBlenderの学校に通いつつ、壁打ちしながら決めています。
- アプリのコードは、作者の指示にもとづいてClaudeが生成しました。

## ファイルの配置

このリポジトリでは、ファイルをすべて最上位に置いています。主なファイルは次のとおりです。

- 公開ページとして配信しているファイル：`index.html`、`main.118f6c78.js`、`main.d2129222.css`（ビルド済み）
- 用語と工程のデータ：`terms.json`、`stages.json`
- アプリのソース：`index.js`、`App.js`、`StageMap.js`、`TermDetail.js`、`Quiz.js`、`useLearned.js`、`useHashRoute.js` と、対応する `.css`
- ビルド前のHTML：`index (2).html`
- 画面の画像：`home.png`、`detail.png`

## ソースから動かす場合

Node.js が必要です。ソースは Create React App のフォルダ構成を前提にしているので、ファイルを次の配置に置き直してから実行します。

    package.json
    package-lock.json
    public/index.html      （このリポジトリの index (2).html）
    src/index.js
    src/index.css
    src/App.js
    src/App.css
    src/components/        （StageMap・TermDetail・Quiz の .js と .css）
    src/hooks/             （useLearned.js、useHashRoute.js）
    src/data/              （terms.json、stages.json）

置き直したフォルダで、次を実行します。

    npm install
    npm start

ブラウザで `http://localhost:3000` が開きます。

## 公開ページの更新方法

公開ページは、このリポジトリの最上位にある `index.html` を GitHub Pages で配信しています。

用語やコードを変更したときは、上の配置で `npm run build` を実行します。`build/static/js/` と `build/static/css/` に出力された `main.〜.js` と `main.〜.css` をこのリポジトリの最上位に置き、`index.html` が読み込むファイル名を新しい名前に合わせます。

## 用語の追加方法

`terms.json` の配列に、次の形式で追加します。

    {
      "id": "ハイフン区切りの英数字ID",
      "term_ja": "日本語の用語名",
      "term_en": "English Term",
      "stage": "basics / modeling / look / rig / layout / animation / render のいずれか",
      "short_definition": "一文での定義",
      "why_important": "なぜ重要か",
      "philosophical_meaning": "思想的な意味づけ",
      "concrete_examples": ["具体例1", "具体例2", "具体例3"],
      "common_mistakes": ["勘違い1", "勘違い2"],
      "one_line_mission": "Blenderで試す一行の課題",
      "related_terms": ["関連用語1", "関連用語2"]
    }

`related_terms` に書いた名前が辞典内にあれば、詳細ページで自動的にリンクになります。配列内の並び順が、そのまま工程内の表示順（学習順）になります。工程の名前と説明は `stages.json` にあります。追加した用語を公開ページに反映するには、上の「公開ページの更新方法」の手順が必要です。

## 技術構成

- React 18（Create React App）
- 外部のAPIやサーバーを使わない静的なアプリ（データは `terms.json` と `stages.json`）
- 公開は GitHub Pages（main ブランチの最上位を配信）
