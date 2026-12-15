---
title: 報告書もスライドも卒論もすべてQuartoで。｜Git/GitHubとClaudeで回す卒研文書作成ワークフロー
tags:
  - Quarto
  - Git
  - GitHub
  - Claude
  - 卒業研究
private: false
updated_at: '2026-12-16T00:18:27+09:00'
id: e7abd888ec41efb8d657
organization_url_name: null
slide: false
ignorePublish: false
posting_campaign_uuid: null
agreed_posting_campaign_term: false
---
> 週報から卒論まで、卒業研究の提出物を1つのQuartoリポジトリとGitHubで一元管理し、Claudeと作る方法です。

## はじめに

![このワークフローで作れる提出物（左から進捗報告書、発表スライド、卒論概要、卒業論文の表紙。中身はテンプレートの架空のサンプル）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261210_Quarto_Thesis-01_image.avif)

卒業研究って提出物多くないですか？私はこうしたものが必要でした。

* **進捗報告書とスライド**：ほぼ毎週、どちらかを提出
* **卒論概要**：A4で1ページ、2段組。文字の大きさやフォントまで指定あり
* **卒業論文**：研究室の形式に合わせた表紙・概要・目次付き

しかも、途中で文献の書き方の指定が変わったりします。形式も書式もバラバラで、Quartoを使っていても、設定やファイルを手で直すのが大変でした。

**そこで、こうした様々な形式の文書を簡単に作り分けるワークフローを開発しました。**

今は、これを全部1つのGitHubリポジトリから出しています。書式のひな形づくりも、提出前の体裁直しも、デスクトップアプリのClaudeにチャットで頼んでいます。

せっかくなので、[テンプレート](https://github.com/tademushi2004/quarto-thesis-template)にして公開しました。卒研の書類づくりに追われている人は、ぜひそのまま使ってください！

:::note info
この記事は、以前書いた次の2本をブラッシュアップしたものです。

* [Quarto + Gitで資料を作る記事](https://qiita.com/tademushi/items/514a81d6c3120949d9d2)
* [1スライド・1メッセージの企画書の記事](https://qiita.com/tademushi/items/1e6d4d7e65b06bc94d96)
:::

## 第1部 仕組み：Claudeと回す卒研リポジトリ

### 1-1 なぜ1つのリポジトリにまとめるのか

提出物ごとにフォルダやファイルがバラバラだと、同じ作業を何度もやることになります。

* 参考文献を、報告書にもスライドにも概要にも貼り直す
* 「用語を統一して」と言われて、全ファイルを開いて直す
* 先週のスライドの図を作ったコードが、どこにあるか分からない

1つのリポジトリにまとめると、文献リスト、書式、図を作るコードが共通になります。直す場所が1か所になるので、直し漏れも減ります。

Claudeにとっても、1つのリポジトリのほうが作業しやすいです。全体を見渡して、「この書式は他の提出物でも使っているから、ここだけ変えると壊れる」と判断できるからです。

**Claudeへの頼み方の例**

```text
卒業研究の提出物（報告書・スライド・概要・卒論）を1つのQuartoリポジトリで管理したいです。
今は提出物ごとにフォルダがバラバラです。まず現状を読んで、まとめ直す案を出してください。
```

### 1-2 全体像

リポジトリの中身はこうなっています。

```text
quarto-thesis-template/
├─ _quarto.yml            # 共通設定（どのファイルを出力対象にするか）
├─ references.bib         # 文献は全提出物で共通の1ファイル
├─ styles/                # 見た目の設定（報告書・スライド・概要）
│   ├─ report.yml
│   ├─ slides.yml
│   ├─ gaiyo.yml
│   └─ sist02-lab.csl     # 文献の書式
├─ templates/             # 新しい提出物のひな形
│   ├─ report.qmd
│   └─ slides.qmd
├─ tools/
│   └─ new_submission.ps1 # ひな形から提出物を作るスクリプト
├─ submissions/           # 提出物（日付_種類のフォルダ）
│   ├─ 2026-10-23_gaiyo/
│   ├─ 2026-11-12_report/
│   └─ 2026-11-19_slides/
└─ thesis/                # 卒論
```

流れは4ステップです。

1. Claudeが、ひな形と書式の設定を作る（最初の1回）
2. `.qmd` ファイルに中身を書く
3. `quarto render` でPDFやスライドを出す
4. 提出した時点にGitのタグを付ける

2〜4は毎回の作業です。1は最初に作ってしまえば、あとは必要なときだけ手直しします。

**Claudeへの頼み方の例**

```text
上のようなフォルダ構成にしたいです。_quarto.yml、styles/、templates/ の中身を、
今の報告書とスライドに合わせて作ってください。
```

このフォルダ構成とひな形は、[テンプレートリポジトリ](https://github.com/tademushi2004/quarto-thesis-template)として公開しています。使い方は「3-2 テンプレートリポジトリから始める」で説明します。

### 1-3 Claudeが作業しやすいリポジトリの条件

デスクトップアプリのClaudeは、チャットで共有したフォルダの中のファイルを、読んだり、作ったり、編集したりできます[^1]。ファイルを実際に読み書きできるので、このやり方が成り立ちます。逆に言えば、読み書きしやすいリポジトリでないと、うまく動きません。

私のリポジトリで気をつけているのは、この3つです。

* **テキストだけで書く**：`.qmd`、`.yml`、`.bib` はすべてテキストです。WordやPowerPointのファイルと違って、AIがそのまま読めて、差分もGitで見られます
* **設定の場所を決めておく**：見た目の設定は `styles/` に、という置き場所を決めて、READMEにも書いておきます
* **ルールをコメントに残す**：たとえば `_quarto.yml` には「見た目の設定はここに書かない」とコメントを入れています。AIも人間も、同じコメントを読んで動けます

**Claudeへの頼み方の例**

```text
このリポジトリのフォルダ構成と運用ルールをREADME.mdにまとめてください。
置き場所のルール（見た目の設定は styles/ など）も入れてください。
```

### 1-4 見た目と中身を分ける

提出物の `.qmd` には、中身と「どの見た目を使うか」の1行だけを書きます。見た目の設定は別ファイルです。

```yaml
---
title: "卒業研究進捗報告書"
author: "氏名"
date: "2026-11-12"
format: pdf
metadata-files:
  - ../../styles/report.yml
---
```

`metadata-files` で、設定を別のYAMLファイルから読み込みます[^2]。用紙サイズ、目次の有無、図の置き方といった設定は `styles/report.yml` に書いてあります。

**ここで一つ注意があります。** 見た目の設定は、プロジェクト全体に自動で効くのではなく、提出物ごとに `metadata-files` で指定したときだけ効きます。

そのため、`styles/report.yml` を直すと、それを読み込んでいる報告書はすべて変わります。逆に、昔の提出物の見た目を残したいときは、新しい設定ファイルを作って、新しい提出物だけそっちを指すようにします。

**Claudeへの頼み方の例**

```text
報告書の余白を狭くして、1ページに収めたいです。styles/report.yml だけを直してください。
過去の提出物の見た目が変わらないか、どの .qmd がこの設定を読み込んでいるかも教えてください。
```

### 1-5 文献は1ファイル、書式はCSLで切り替える

文献は `references.bib` の1ファイルにまとめます。全提出物から同じファイルを参照するので、1回登録すれば、どこでも `[@knuth1984]` と書くだけで引用できます。

```bibtex
@article{knuth1984,
  author  = {Knuth, Donald E.},
  title   = {Literate Programming},
  journal = {The Computer Journal},
  volume  = {27},
  number  = {2},
  pages   = {97--111},
  year    = {1984},
  doi     = {10.1093/comjnl/27.2.97}
}
```

本文に `[@knuth1984]` と書くと、PDFでは `[1]` のような番号になります。そして、`::: {#refs}` を置いた場所に、次のような一覧が自動で入ります。

```text
[1] Knuth, Donald E. Literate Programming. The Computer Journal. 1984, vol. 27, no. 2, p. 97-111.
    https://doi.org/10.1093/comjnl/27.2.97
```

引用の書式は、CSL（Citation Style Language）というファイルで決まります。CSLは、引用と参考文献リストの書き方を決めるファイルです。`styles/report.yml` に書いておけば、それを読み込む提出物すべてに反映されます[^3]。

```yaml
bibliography: ../../references.bib
csl: ../../styles/sist02-lab.csl
```

CSLは、Zotero Style Repository[^4]で、使いたい書式の名前で検索してダウンロードできます。

研究室で書式の指定が変わったときも、CSLを差し替えるだけです。私の場合、途中でAPA形式からSIST 02に変わりましたが、`csl:` の行を書き換えるだけで済みました。

英語の文献の巻・号を英語の表記（vol. 27, no. 2）で出すために、私は `lang: en-US` にしています。日本語の組版は `ltjsarticle` に任せているので、本文には影響しません。

**Claudeへの頼み方の例**

```text
この論文のBibTeXを references.bib に追加してください。キーは「筆頭著者の姓（小文字）+発行年」で、
重複したら a, b を付けてください。
```

### 1-6 図はコードから作る

![make_figures.py で作った図（テンプレートのサンプル。データは架空）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261210_Quarto_Thesis-02_image.avif)

グラフは、Excelで作って画像を貼るのではなく、Pythonのスクリプトから作ります。スクリプトは提出物のフォルダに置き、図は `images/` に出力します。

```text
submissions/2026-10-23_gaiyo/
├─ yourname_20261023_Gaiyo.qmd
├─ make_figures.py        # 図を作るスクリプト
└─ https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/%0A%20%20%20%20%E2%94%94%E2%94%80%20fig_success.avif
```

実行は、リポジトリの直下から次のコマンドです。

```text
python submissions/2026-10-23_gaiyo/make_figures.py
```

`.qmd` からは、図番号を自動で付ける書き方で参照します[^5]。

```markdown
![成功率の比較](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/fig_success.avif){#fig-success width=100%}

@fig-success に示すように、…
```

図の順番が変わっても、番号は自動で振り直されます。`図1` を手で数え直すことはありません。

データを直したら、スクリプトを実行して、PDFを出し直すだけです。図とスクリプトが同じフォルダにあるので、「この図はどのコードで作ったか」で迷いません。

**Claudeへの頼み方の例**

```text
結果の表（data/results.csv）から、成功率を比較する棒グラフを作るスクリプトを書いてください。
2段組の1段の幅（約78mm）に収まるサイズで、images/fig_success.png に出力してください。
```

### 1-7 Git/GitHubで履歴と提出時点を残す

提出するたびに、その時点のタグを付けます。

```text
git tag submit/2026-11-12_report
git push --tags
```

タグは、特定のコミットに付ける目印です[^6]。あとから「提出したときの報告書はどの状態だったか」を、すぐ取り出せます。

PDFとHTMLはGitに入れず、`.gitignore` で除外しています。ソース（`.qmd`、`.yml`、`.bib`、スクリプト）さえあれば、`quarto render` でいつでも作り直せるからです。GitHubにプッシュしておけば、PCが壊れても作り直せます。

大きな構成変更をするときは、ブランチを切ります。私は、リポジトリを目的別のフォルダに組み替えたとき、`restructure` ブランチで作業して、問題がなかったので `main` に統合しました。変更前の状態にはタグ（`before-restructure`）を付けてあるので、いつでも戻れます。

**Claudeへの頼み方の例**

```text
今の状態に「submit/2026-11-12_report」のタグを付けて、GitHubに送りたいです。手順を教えてください。
PDFがGitに入っていないかも確認してください。
```

## 第2部 実践：卒研の提出物を作ってみる

ここからは、実際にこのワークフローを用いて提出物を1つずつ作っていきます。

### 2-1 進捗報告書

![進捗報告書のPDF（1〜2ページ目。テンプレートのサンプル）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261210_Quarto_Thesis-03_image.avif)

報告書は、ひな形から作ります。スクリプトに種類と日付を渡すと、提出物のフォルダと `.qmd` ができます。このスクリプトはWindowsのPowerShell用です。

```text
powershell -ExecutionPolicy Bypass -File .\tools\new_submission.ps1 -Type report -Date 2026-11-12
```

```text
submissions/2026-11-12_report/
└─ yourname_20261112_Report.qmd
```

ひな形には、毎回使う見出しが最初から入っています。

```markdown
# 1. 今週の進捗報告

# 2. 次週までの課題設定

# 3. 相談事項

# 参考文献

::: {#refs}
:::
```

`::: {#refs}` の位置に、本文で引用した文献の一覧が自動で入ります。

見た目は `styles/report.yml` です。主な設定はこれだけです。

```yaml
lang: en-US
crossref:
  fig-prefix: "図"
  fig-title: "図"
format:
  pdf:
    pdf-engine: lualatex
    documentclass: ltjsarticle
    papersize: a4
    toc: true
    toc-title: "目次"
    fig-pos: "H"
```

`crossref` で、図の番号を「Figure 1」ではなく「図1」にしています。`fig-pos: "H"` は、図を書いた位置にそのまま置く設定です。これがないと、LaTeXが図を次のページに飛ばすことがあります。

書き終わったら、PDFを出します。

```text
quarto render submissions/2026-11-12_report/yourname_20261112_Report.qmd
```

**Claudeへの頼み方の例**

```text
11/12提出の報告書を作ってください。今週やったことは次のメモのとおりです。
（メモを貼る）
図は make_figures.py で作り、文献は references.bib から引用してください。
```

### 2-2 進捗発表スライド

![進捗発表スライド（表紙と本文のスライド。テンプレートのサンプル）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261210_Quarto_Thesis-04_image.avif)

スライドも、同じスクリプトで作ります。

```text
powershell -ExecutionPolicy Bypass -File .\tools\new_submission.ps1 -Type slides -Date 2026-11-19
```

**出力はPDFではなく、ブラウザで開くHTMLのスライド（reveal.js）です。** 見た目は `styles/slides.yml` と `styles/slides.scss` で決めています。

```yaml
format:
  revealjs:
    theme: [default, ../../styles/slides.scss]
    transition: none
    center: false
    slide-number: true
```

`slides.scss` には、スライドの部品をクラスとして用意しています。

* `.category-slide`：章の区切りのスライド
* `.top-tag`：スライド右上の小さな見出し
* `.image-box`：図を置く枠
* `.one-message`：そのスライドで一番言いたいこと

本文では、クラス名を付けるだけで使えます。

```markdown
## スライドのタイトル

::: {.top-tag}
小見出し
:::

::: {.image-box}
![](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/fig_result.avif)
:::

::: {.one-message}
このスライドで一番言いたいこと
:::
```

フォントは、Noto Sans JPを必要な文字だけに絞って、リポジトリに入れています。

<details><summary>スライドをPDFにする方法</summary>

1. 出力したHTMLを、Chrome で開く
2. `E` キーを押して、印刷用の表示に切り替える
3. `Ctrl+P` で印刷の画面を開く
4. 送信先を「PDFに保存」、レイアウトを「横」、余白を「なし」にする
5. 「背景のグラフィック」にチェックを入れて、保存する

</details>

**Claudeへの頼み方の例**

```text
11/19の進捗発表スライドを、先週の報告書（submissions/2026-11-12_report）の内容から作ってください。
1スライドで言いたいことは1つにして、.one-message に書いてください。
```

### 2-3 卒論概要

![卒論概要のPDF（A4で1ページ、2段組。テンプレートのサンプル）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261210_Quarto_Thesis-05_image.avif)

卒論概要は、書式の指定が一番細かい提出物でした。A4で1ページ、題目の下から2段組、文字の大きさは題目15pt、氏名12pt、本文10ptです。

この指定は `styles/gaiyo.yml` と `styles/gaiyo-header.tex` にまとめています。

```yaml
format:
  pdf:
    classoption: [a4paper, 10pt, jafontscale=1]
    geometry: [top=23mm, bottom=23mm, left=23mm, right=23mm]
    include-in-header: ../../styles/gaiyo-header.tex
```

題目と氏名は1段で、本文は2段に分けたいので、ここだけLaTeXを直接書いています。

```latex
\twocolumn[{%
  \begin{center}
    {\fontsize{15pt}{21pt}\selectfont\bfseries 題目\par}
  \end{center}
  \begin{flushright}
    {\fontsize{12pt}{17pt}\selectfont 学生ID\quad 氏名\\ 指導教員\quad 教員名\par}
  \end{flushright}
}]
```

つまずいたのはフォントです。指定のフォントは「UDデジタル教科書体」でした。フォント名で指定すると、環境によって名前の表記が違い、うまく見つからないことがあります。そこで、ファイル名と番号で直接指定し、見つからないときは別のフォントに切り替えるようにしました。

```latex
\IfFontExistsTF{UDDigiKyokashoN-R.ttc}{
  \setmainjfont{UDDigiKyokashoN-R.ttc}[FontIndex=1, BoldFont=UDDigiKyokashoN-B.ttc, BoldFeatures={FontIndex=1}]
}{
  % 見つからないときの代わりのフォント
}
```

概要は、指導教員のコメントを受けて2回書き直しました。コメントを受けて直すときは、Claudeに次の順で頼めます。

1. コメントを貼って、題目と書き出しの案を出してもらう
2. 案を選んで、`.qmd` を書き換えてもらう
3. 同じ言い回しを使っている報告書にも反映してもらう

3が、1つのリポジトリにまとめている良さです。Claudeはリポジトリ全体を読めるので、概要で変えた題目を報告書からも探して直せます。

**Claudeへの頼み方の例**

```text
卒論概要に、指導教員から次のコメントをもらいました。
（コメントを貼る）
題目と書き出しの修正案を3つ出してください。決めたら、同じ表現を使っている報告書も直してください。
```

### 2-4 卒業論文

![卒業論文のPDF（表紙、第1章、図の入ったページ。テンプレートのサンプル）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261210_Quarto_Thesis-06_image.avif)

卒論は、章ごとにファイルを分けています。`thesis/sotsuron.qmd` が本体で、各章を読み込みます。

```markdown
{{< include chapters/01_introduction.md >}}

{{< include chapters/02_related_work.md >}}

{{< include chapters/03_methods.md >}}
```

`include` は、そのファイルの中身をその場に貼り付けたのと同じ動きをします[^7]。章ごとに分けておくと、Claudeに「3章だけ直して」と頼みやすくなります。

本体の設定はこうです。

```yaml
date: 2026-11-23
date-format: "YYYY[年]M[月]D[日]"
lang: en-US
bibliography: ../references.bib
csl: ../styles/sist02-lab.csl
format:
  pdf:
    pdf-engine: lualatex
    documentclass: ltjsreport
    classoption: [11pt, titlepage]
    top-level-division: chapter
    number-sections: true
    include-in-header: sotsuron-header.tex
    include-before-body: before-body.tex
    keep-tex: true
```

ここでも `lang: en-US` が効いて、一つ問題が出ました。見出しが「Chapter 1」「Contents」と英語になってしまうのです。`sotsuron-header.tex` で、「第1章」「目次」に戻す設定を入れて解決しました。

```latex
\addto\captionsenglish{%
  \renewcommand{\prechaptername}{第}%
  \renewcommand{\postchaptername}{章}%
  \renewcommand{\contentsname}{目次}%
}
```

私の卒論では、表紙や要旨のページを研究室のLaTeXスタイルファイルで作りました。研究室のものなので、テンプレートには代わりに簡単なスタイルファイル（`thesis/thesis-style.sty`）を入れています。

出力は、ほかの提出物と同じです。

```text
quarto render thesis/sotsuron.qmd
```

卒論はこのPDFで提出しました。今のところ大きな問題は起きていません。

**Claudeへの頼み方の例**

```text
thesis/chapters/04_results.md の表と図の番号が、本文の参照とずれていないか確認してください。
ずれていたら直して、PDFを出し直す前に何を変えたか教えてください。
```

## 第3部 このやり方を始めたい人へ

### 3-1 用意するもの

必要なものは5つです。

| もの | 役割 | 料金 |
| --- | --- | --- |
| Quarto | `.qmd` からPDFやスライドを作る | 無料 |
| Git | 履歴を残す | 無料 |
| GitHub | 履歴をネット上に置く | 無料 |
| VS Code | リポジトリの中身を見る | 無料 |
| Claude（デスクトップアプリ） | ファイルを読み書きして作業する | **有料プラン** |

**Quarto** は、公式サイトからインストールします。PDFを出すにはLaTeXも必要です。`quarto install tinytex` で、Quarto用の軽いLaTeX環境が入ります[^8]。

**Git** は、Windowsなら Git for Windows を入れます。 **GitHub** はアカウントを作るだけです。インストールの手順は、[前の記事の環境構築の章](https://qiita.com/tademushi/items/514a81d6c3120949d9d2)にまとめています。

**VS Code** は、リポジトリの中身を見るための道具として使います[^9]。ファイルを書くのはClaudeに任せても、何がどこにあるか、どこが変わったかは自分の目で確認したいです。VS Codeなら、左側にフォルダの中身が並び、Gitの変更点も色付きで見られます。Quartoの拡張機能を入れると、`.qmd` の見出しやコードにも色が付きます。

**Claude** は、デスクトップアプリを使います。チャットでリポジトリのフォルダを共有すると、Claudeがその中のファイルを読み書きできるようになります。

**ここは注意が必要です。** フォルダの中のファイルを読み書きしてもらう機能は、有料プラン（Pro以上）が対象です[^10]。2026年12月時点の料金は次のとおりです[^11]。

* Free：$0（この記事のやり方には使えません）
* Pro：月$20（年払いなら月$17相当）
* Max：月$100
* さらに上のプランもあります

使える量には上限があり、一定時間ごとにリセットされます。私は個人のProプランで、卒研の作業には足りています。

料金とプランの内容はよく変わります。始める前に、公式の料金ページを確認してください。

### 3-2 テンプレートリポジトリから始める

この記事のやり方をまとめたリポジトリを、テンプレートとして公開しています。サンプルの提出物が入っているので、そのまま `quarto render` で試せます。

https://github.com/tademushi2004/quarto-thesis-template

GitHubのテンプレートリポジトリは、中身を丸ごとコピーして、自分の新しいリポジトリを作れる仕組みです[^12]。手順はこうです。

1. テンプレートのページで「Use this template」→「Create a new repository」を押す
2. リポジトリ名を付けて、公開か非公開かを選ぶ（卒研なら非公開がおすすめです）
3. 「Create repository」を押す
4. できたリポジトリを、自分のPCにクローンする

テンプレートには、報告書・スライド・概要の設定、ひな形、作成スクリプト、文献ファイルの見本、卒論の骨組みが入っています。サンプルの本文と数値はすべて架空で、研究室のスタイルファイルや私の個人情報は入っていません。

クローンしたら、まずClaudeにフォルダを共有して、自分用に書き換えてもらいます。

**Claudeへの頼み方の例**

```text
このリポジトリを、自分の卒研用に書き換えたいです。
氏名は「山田太郎」、ファイル名の先頭は「tyamada_」にしてください。
研究室の書式の指定は次のとおりです。（指定を貼る）
styles/ の設定を合わせて、報告書のひな形から1つ試しにPDFを出してください。
```

### 3-3 向いている人・向いていない人

向いているのは、こんな人です。

* 提出物の数が多く、書式の指定が細かい
* 書式の指定が途中で変わることがある
* Markdownのようなテキストで書くのが苦にならない

向いていないのは、こんな場合です。

* 指導教員がWordファイルに直接コメントを入れて返す研究室
* 研究室のメンバーと、同じファイルを同時に編集する必要がある

私の場合は、卒業論文は個人単位で、提出物はPDF形式だったので、このやり方にとてもマッチしました。

逆に、Wordファイルで提出するよう決まっている場合は、このやり方は合いません。始める前に、提出の形式を確認してください。

## まとめ

このやり方のおかげで文書作成にかかる時間が大幅に短縮され、卒業研究がグッと楽になりました。同じように提出物に追われている卒研生の役に立てば、めちゃくちゃ嬉しいです。

最後におさらいです。

* 卒研の提出物は、1つのQuartoリポジトリにまとめると、文献・書式・図が共通になり、直す場所が1か所になります
* 見た目の設定を `styles/` に分けておくと、書式の変更が設定ファイルの数行で済みます
* デスクトップアプリのClaudeにフォルダを共有すれば、ひな形づくりも体裁直しもチャットで頼めます

始めるときは、この順番で進めます。

| 順番 | やること |
| --- | --- |
| 1 | Quarto、Git、VS Codeを入れて、GitHubのアカウントを作る |
| 2 | Claudeの有料プランに入り、デスクトップアプリを入れる |
| 3 | テンプレートリポジトリから自分のリポジトリを作る |
| 4 | Claudeにフォルダを共有して、名前と書式を自分用に書き換えてもらう |
| 5 | 最初の報告書を作って、`quarto render` でPDFを出す |
| 6 | 提出したらタグを付けて、GitHubに送る |

テンプレートは `Use this template` を押すだけで使い始められます。ぜひ試してみてください！

https://github.com/tademushi2004/quarto-thesis-template

Gitの使い方は、[Gitの記事](https://qiita.com/tademushi/items/d068ef8d3c30e3e4c75b)で詳しく書いています。

最後までお読みいただきありがとうございました。

> 記事中の報告書・スライド・卒論概要・卒業論文の画像は、テンプレートに入れたサンプルです。研究の内容と数値はすべて架空です。
> この記事は、2026年12月時点の情報と、筆者のWindows環境での運用をもとに書いています。
> Claudeのフォルダを読み書きする機能は有料プランが必要で、料金とプランの内容は変わることがあります。最新の情報は公式サイトで確認してください。
> 卒業研究の提出物の形式や書式は、大学・研究室の決まりを優先してください。
> AIが作ったファイルや修正は、提出前に必ず自分で確認してください。

[^1]: Anthropic, "Navigating the Claude desktop app: Chat, Claude Cowork, Claude Code", Claude. https://claude.com/resources/tutorials/navigating-the-claude-desktop-app (参照 2026-12-10)
[^2]: Quarto, "Quarto Projects", Quarto Guide. https://quarto.org/docs/projects/quarto-projects.html (参照 2026-11-26)
[^3]: Quarto, "Citations & Footnotes", Quarto Guide. https://quarto.org/docs/authoring/citations.html (参照 2026-11-26)
[^4]: Zotero, "Zotero Style Repository", Zotero. https://www.zotero.org/styles (参照 2026-12-15)
[^5]: Quarto, "Cross References", Quarto Guide. https://quarto.org/docs/authoring/cross-references.html (参照 2026-11-26)
[^6]: Scott Chacon, Ben Straub, "Git の基本 - タグ", Pro Git 第2版. https://git-scm.com/book/ja/v2/Git-の基本-タグ (参照 2026-11-26)
[^7]: Quarto, "Includes", Quarto Guide. https://quarto.org/docs/authoring/includes.html (参照 2026-11-26)
[^8]: Quarto, "PDF Basics", Quarto Guide. https://quarto.org/docs/output-formats/pdf-basics.html (参照 2026-11-26)
[^9]: Microsoft, "Visual Studio Code". https://code.visualstudio.com/ (参照 2026-11-26)
[^10]: Anthropic, "Claude Cowork", Claude. https://claude.com/product/cowork (参照 2026-12-10)
[^11]: Anthropic, "Plans & Pricing", Claude. https://claude.com/pricing (参照 2026-12-10)
[^12]: GitHub, "テンプレートからリポジトリを作成する", GitHub Docs. https://docs.github.com/ja/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template (参照 2026-11-26)
