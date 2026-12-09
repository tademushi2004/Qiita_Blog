---
title: 動くだけのゲームを、遊べるゲームにする：Claude Codeと作った「地雷かいだん」
tags:
  - ゲーム開発
  - ClaudeCode
  - TypeScript
  - vite
  - 個人開発
private: false
updated_at: '2026-12-09T23:41:17+09:00'
id: e2ea6fb49fcdc40e4cdb
organization_url_name: null
slide: false
ignorePublish: false
posting_campaign_uuid: null
agreed_posting_campaign_term: false
---

> AIが作ったゲームがつまらなかったので、遊べるゲームにするために手を入れた点とチェックリストをまとめます。

## はじめに

『地雷グリコ』と同じルールで遊べるブラウザゲーム「地雷かいだん」をClaude Codeと相談しながら作りました。

- 遊ぶ：https://tademushi2004.github.io/jirai-kaidan/
- ソースコード（MIT）：https://github.com/tademushi2004/jirai-kaidan

![地雷かいだんのタイトル画面](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-01_image.avif)

すでにルールが確定しているゲームなので、AIを使えば簡単に作れると思っていました。ところがAIが作ってきたゲームは、バグもなく遊べるのに **全く面白くありません。** そこで、私がゲームを遊べるものにするために行った工夫と成果物を紹介します。

## 1. 成果物紹介

『地雷グリコ』とは青崎有吾さんの小説[^1]に出てくるゲームの一つです。第1ゲームの名前がそのまま本のタイトルになっています。小説のほかに漫画とドラマがあります。この記事は原作のルールを使うので敬意をこめて3つとも紹介します。

- 小説：[地雷グリコ（角川文庫）](https://www.amazon.co.jp/dp/B0GX3796GZ)
- 漫画（作画：暁月あきら）：[地雷グリコ 1（ヤングアニマルコミックス）](https://www.amazon.co.jp/dp/B0DTGHG629)
- ドラマ：[地雷グリコ（Prime Video）](https://www.amazon.co.jp/gp/video/detail/B0HKYKLXZ9)

ゲームはグリコをしながら階段を上り、相手より先にゴールにたどり着いたら勝ちというものです。ゴールは46段目です。じゃんけんに勝った手の分だけ進みます。勝ったら必ず進みます。

![地雷かいだんの対戦画面](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-02_image.avif)

| 勝った手 | 進む段数 | 掛け声 |
|---|---|---|
| グー | 3段 | グリコ |
| チョキ | 6段 | チヨコレイト |
| パー | 6段 | パイナツプル |

ただしふつうのグリコとは違い **お互いが地雷を仕掛けます**。地雷のルールは次のとおりです。

- 各自が1〜45段目に地雷を3個、相手に見せずに置きます。重なったら重なった段だけ告げて置き直します
- 相手の地雷を踏むと10段戻ります。これを **被弾** と呼びます。0段より下には戻りません。踏んだ地雷は消えます
- 戻った先にも相手の地雷があればまた10段戻ります。これを **連鎖** と呼びます
- 自分の地雷を踏んでも罰はありません。これを **ミス** と呼びます。ただし地雷は残って位置が相手にばれます
- じゃんけんで勝ち負けがつくまでを1ターンと数えます。あいこは同じターンの中でやり直します
- 1ターンの中で同じ手によるあいこ（グー同士・チョキ同士など）が5回連続すると、そのターンのじゃんけんはゴールに近いほうの勝ちになります。同じ段に立っているときは先にその段に来ていたほうがゴールに近いと見なします。勝ったほうは3段か6段を好きなほうで進みます。途中で別の手のあいこになったら1回目から数え直します
- 発言は自由です。地雷の位置の宣言も嘘もかまいません

## 2. AIが作った最初のゲーム

Claude Codeに仕様資料と参考コードを読んでもらいました。確認事項に答えて実装計画を承認し、実装してもらった最初の版がこれです。

![AIが作った最初の版（暗い配色で、階段が縦長のリスト）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-03_image.avif)

**…………ダサい！！！**

### ちゃんと動きはするんだけど……

**バグはなく、仕様どおりに動きました。**

- **ルール本体**：画面から分離した純粋関数で、原作の例から起こしたテストで確かめています
- **CPU**：「よわい」「ふつう」「つよい」の3段階で、地雷を推理して手を混ぜて選びます
- **強さの順**：AI同士を各2000局戦わせて、つよい＞ふつう＞よわいの順を確認しました。つよいはよわいに78.5%、つよいはふつうに67.5%、ふつうはよわいに61.8%勝ちました

なぜ手を混ぜるのが最適なのかは[「地雷グリコ」必勝法を考える](https://qiita.com/tademushi/items/a6eb7ebb5dbd1b8384d4)に書きました。

### でも、面白くないんだよなぁ

**ところが遊んでみると直したい点がいくつも出てきました。**

- 階段が **一画面に収まらない**
- 段数の数字が **縦にそろわない**
- **デザインがとにかくダサい**
- **手を選ぶ楽しみがない**
- **お節介な表示が多い**

**ルールが正しく動くことと遊んで面白いことは別でした。**

## 3. 手を入れる

最初の版に3回に分けて手を入れました。直した点を、見やすさ・操作の手触り・アクセシビリティの3つに分けて紹介します。

### 見やすさ

ここでは、盤面と表示が遊びながらひと目で読み取れるかに着目しました。直した点は3つです。階段を一画面に収めたこと・数字を縦にそろえたこと・デザインを「放課後の階段」にしたことを、AIが作った版と並べて紹介します。

#### 階段を一画面に

| AIが作った版 | 直した版 |
|---|---|
| ![AIが作った版の階段（縦長のリスト）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-03_image.avif) | ![直した版の階段（6列×8段の盤）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-04_image.avif) |
| 問題点： **階段が一画面に収まらない。** | 改善と工夫： **6列×8段のすごろく盤** にして行ごとに折り返しました。全47段を **スクロールなしで** 見渡せます。スマホでも使えます。 |

**理由**：このゲームは、階段に地雷を仕掛けながら登る速さを競います。互いの位置をすぐ読み取れることは、ゲームの進行やプレイヤーの推理を支える土台です。

#### 数字を縦にそろえる

| AIが作った版 | 直した版 |
|---|---|
| ![AIが作った版の数字の並び（縦にそろっていない）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-05_image.avif) | ![直した版の盤（3の倍数が2列目と5列目にそろっている）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-06_image.avif) |
| 問題点： **段数の数字が縦にそろわない。** | 改善と工夫： **スタートを2マス分** にして **3の倍数が2列目と5列目にそろう** ようにしました。 |

**理由**：地雷を踏むまでは、プレイヤーは3の倍数の段にしか止まりません。3で割った余りが同じ数字が縦に並ぶと、止まる段が読み取りやすくなります。

#### デザインを「放課後の階段」にする

| AIが作った版 | 直した版 |
|---|---|
| ![AIが作った版のタイトル画面（暗い配色）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-07_image.avif)<br>![AIが作った版の対戦画面（暗い配色）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-03_image.avif) | ![直した版のタイトル画面（紙・墨・朱）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-08_image.avif)<br>![直した版の対戦画面（紙・墨・朱）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-04_image.avif) |
| 問題点： **デザインがダサい。** | 改善と工夫：1回目の指摘のあとに3つのデザイン案を比べて **B案「放課後の階段」** を選び、作り直してもらいました。**紙・墨・朱のフラットなデザイン** です。 |

**理由**：原作の優しいデスゲームの雰囲気に近づけるためです。もとのデザインが、かなりダサかったからでもあります。

### 操作の手触り

ここでは、操作したときの気持ちよさと結果の見せ方に着目しました。直した点は4つです。手のカード・お節介な表示・爆発の演出・勝敗の演出を、AIが作った版と並べて紹介します。

#### 手をカードにする

| AIが作った版 | 直した版 |
|---|---|
| ![AIが作った版の手のボタン](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-09_image.avif) | ![直した版の手のカード（パーが持ち上がった状態）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-10_image.avif) |
| 問題点： **手を選ぶ楽しみがない。** | 改善と工夫： **グー・チョキ・パーをカード** にしました。**1回タップするとカードが持ち上がり、もう1回タップすると勝負** です。これは誤タップを防ぐためでもあります。演出中に連打すると **次の勝負に予約** されます。だんだん焦れて連打したくなるだろうと考えたからです。 |

**理由**：手を選ぶ操作は、おそらくこのゲームで最も多く行う操作です。そこを面白くしたかったからです。『カイジ』の限定ジャンケンで、カードを選んで勝負する場面に影響を受けています。

#### お節介を減らす

| AIが作った版 | 直した版 |
|---|---|
| ![AIが作った版の手のボタン（「勝てば15段へ」の注釈つき）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-09_image.avif) | ![直した版の手のカード（「グー +3」だけ）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-10_image.avif) |
| 問題点： **お節介な表示が多い。** | 改善と工夫：手のカードに「安全か」の注釈を付けず **「グー +3」だけ** にしました。残りの地雷数と2人の段差は常に表示しています。記録は時系列に番号を付けて表示します。 |

**理由**：地雷の推理合戦や、あえて地雷を踏む・踏まないといった駆け引きは、原作でも描かれたこのゲームの醍醐味の一つです。プレイヤーが考える余地を残したかったからです。

#### 爆発の演出

| AIが作った版 | 直した版 |
|---|---|
| （画像なし） | ![被弾の演出（黒煙と赤黒い画面）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-12_image.avif)<br>![命中の演出（金色の光と紙吹雪）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-13_image.avif)<br>![連鎖の2発目以降の命中（3連鎖）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-18_image.avif) |
| 問題点： **地味すぎて爆発したことに気づかないほうが多い。** | 改善と工夫： **被弾と命中で演出と音を変えました。** 被弾（自分が踏んだ）は黒煙と赤黒い画面。命中（相手に踏ませた）は金色の光と紙吹雪です。連鎖は2発目以降ほど派手になります。 |

**理由**：爆発は、このゲームをただのグリコにとどめない、オリジナルの重要な要素です。だから目立たせる必要がありました。

#### 勝敗の演出

| AIが作った版 | 直した版 |
|---|---|
| ![AIが作った版の結果画面（負け）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-14_image.avif)<br>（勝利時の画像なし） | ![直した版の負けの演出](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-15_image.avif)<br>![直した版の勝ちの演出](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-16_image.avif) |
| 問題点： **ものすごくそっけなく勝ったか負けたかの違いがほとんどない。** | 改善と工夫：勝つと **紙吹雪と歓声。** 負けると **画面が沈んで鐘が鳴ります。** |

**理由**：正しい行いはしっかり褒め、間違いは間違いだと明確に示す必要があるからです。

### アクセシビリティ

ここでは、色覚や振動・点滅・音への感じ方が人によって違っても遊べるかに着目しました。「振動・点滅を減らす」設定と音のミュート・音量の設定は、最初の版から入っていました。設定はブラウザのlocalStorageに保存されます。直した点は、色だけで区別しないことの1つです。AIが作った版と並べて紹介します。

#### 色だけで区別しない

| AIが作った版 | 直した版 |
|---|---|
| ![AIが作った版（色は青緑とピンク）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-03_image.avif) | ![直した版（青の丸と橙のひし形）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-04_image.avif) |
| 問題点： **ふつうの色覚の人でも見づらいデザイン。** 色覚の違いがある人や[ロービジョン](https://medicalnote.jp/contents/160601-001-YR)（見えにくさがあり、矯正しても日常生活に不便がある状態[^2]）の人には、もっと見づらかったのではないかと思います。 | 改善と工夫： **自分は青の丸、AIは橙のひし形** にしました。さらに **マスの印の字（雷・爆・済・言）でも区別** できます。色覚の3つの型と白黒の見え方をシミュレーション（[Machado行列](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html)[^3]）して区別できるかを確かめました。 |

**理由**：友人に色覚の違いがある人がいるためです。また、色覚の違いがある人にも見えるデザインは、結果として多くの人にとって見やすい、ユニバーサルな良いデザインになると考えてもいるからです。

![完成版の色覚シミュレーション（加工画像。左から、通常、P型、D型、T型、白黒）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-19_image.avif)

上の画像は、完成版の画面に色覚の変換をかけた加工画像です。

## 4. ゲームを面白くするためのポイント

3章の直しから、ほかのゲームにも使えるポイントを取り出します。見やすさ・操作の手触り・アクセシビリティの順です。それぞれ、先に **根拠** （資料に書かれていること）を示して、そこから **言えること** を書きます。

考え方は、次の資料の影響を受けています。

- [桜井政博『桜井政博のゲーム作るには』](https://www.youtube.com/@sora_sakurai_jp)[^4]：YouTubeの動画シリーズ。**私が手を入れた点の多くは、この動画の影響を受けています**
- [Steve Swink『Game Feel』](https://shop.elsevier.com/books/game-feel/swink/9780123743282)[^5]：操作の手触り（game feel）を扱った本
- [Martin Jonasson、Petri Purho「Juice It or Lose It」](https://gdcvault.com/play/1016487/Juice-It-or-Lose)[^6]：小さな工夫を重ねて遊んで満足できるものにする講演
- [Jan Willem Nijman「The Art of Screenshake」](https://www.youtube.com/watch?v=AJdEqssNZ-U)[^7]：フィードバックを少しずつ足していく講演
- [カピ『「動くが面白くない」を解決するGame Feelガイド』](https://zenn.dev/kapi0622/books/0d107732880fc8)[^8]：Swinkの考え方を実装に近い形で整理したZennのブック。以下「ブログ」と書きます

### 見やすさ

**根拠**

桜井さんは動画で次のように話しています。

- [大事なものと小さなものを見分けて見られる場所に力を集中させる](https://www.youtube.com/watch?v=u3phczQfi90)[^9]
- [重要度に応じてアイコンの大きさを変える](https://www.youtube.com/watch?v=An29jZOqyGY)[^10]
- [わかりやすさとスタイル性（おしゃれさ・かっこよさのようなもの）は相反しがち。わかりやすいのが一番とは言い切れない](https://www.youtube.com/watch?v=0Va3ue6Qk-0)[^11]
- [メニューは世界を語る](https://www.youtube.com/watch?v=hjIGxUHEokY)[^12]

**言えること**

#### ポイント1：大事な情報は、ひと目で見える場所に置く

**遊びながら見る情報は、スクロールなしで全体が見えるようにします。** 大事な情報がスクロールの先に隠れていると、見られる場所に力を集中できません。見渡せるかどうかは、遊んでみて初めて気づきます。

#### ポイント2：見た目の方向性は、案を比べて選ぶ

**1案だけ作らせず、方向性の違う案を2〜4つ見せてもらいます。** わかりやすさとスタイル性が相反しがちなので、どちらを取るかは案を並べて決めます。選ぶ基準は、作品の雰囲気に近いかどうかです。

### 操作の手触り

操作の手触り（game feel）とは、**操作したときに、画面や音がどう返ってくるかの気持ちよさ** です。[Steve Swink](https://shop.elsevier.com/books/game-feel/swink/9780123743282)が本にまとめた考え方です[^5]。ただし[ブログ](https://zenn.dev/kapi0622/books/0d107732880fc8/viewer/f809cc)によると、定義の対象はリアルタイム操作のゲームで、ターン制は定義の外です[^13]。このゲームはターン制なので、定義のうち演出を足す層（ポリッシュ）の考え方を借りました。

**根拠**

- [Jonassonたち](https://gdcvault.com/play/1016487/Juice-It-or-Lose)は、**少ない入力に豊かな反応を返すこと** を、満足度を上げる工夫の中心に置いています[^6]
- [ブログ](https://zenn.dev/kapi0622/books/0d107732880fc8/viewer/fafd5e)は、手触りを次の6つに分けて整理しています：反応の速さ・見た目・音・画面の動き・時間の操作（止める、遅くする）・重さや勢いの感じ。いくつかの資料をまとめた、著者自身の整理です[^14]

**言えること**

#### ポイント3：操作には、すぐ反応を返す

**入力を受け付けたことが、すぐ見えるようにします。** [ブログ](https://zenn.dev/kapi0622/books/0d107732880fc8/viewer/fafd5e)も、反応の速さ（入力応答性）が「土台」としての位置を占めるとしています[^14]。

#### ポイント4：結果の違いを、はっきり見せる

**良い結果と悪い結果で、見た目と音の両方を変えます。** 差をつけるテクニックとして、桜井さんは動画で次のような工夫を挙げています。

- [ヒットストップ](https://www.youtube.com/watch?v=APOD1fmwPaM)：大事な場面で、動きを一瞬止めます[^15]
- [効果音の音量](https://www.youtube.com/watch?v=Zf8o_0J3p-o)：プレイヤーへの影響が大きい出来事ほど、大きく目立つ音にします[^16]
- [大げさな動き](https://www.youtube.com/watch?v=IUK8_lZrb-I)：モーションは、控えめにせず、やり過ぎるくらいでちょうどよいとされます[^17]
- [画面振動](https://www.youtube.com/watch?v=2PiaksTjLHM)：画面を揺らして、手応えを出します。やり過ぎには注意が必要です[^18]

ブログによると、視覚と聴覚を同じ出来事に重ねると、手応えとして感じやすいとされます[^19]。このゲームでは、被弾と命中で演出と音を変えました（3章の「爆発の演出」）。

**演出は、一度に足さず少しずつ足して確かめます。** [Nijmanの講演](https://www.youtube.com/watch?v=AJdEqssNZ-U)も、同じ進め方でした[^7]。

### アクセシビリティ

**根拠**

次の3つを基準にしました。

- **[WCAG](https://www.w3.org/TR/WCAG21/)**（Web Content Accessibility Guidelines）：W3Cが公開しているウェブコンテンツの指針です。達成基準がA・AA・AAAの3つのレベルに分かれています。この記事ではバージョン2.1を参照します[^20]
- **[Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/)**：ゲーム開発者向けのガイドラインです。項目が基本・中級・上級に分かれています[^21]
- **[Xbox Accessibility Guidelines（XAG）](https://learn.microsoft.com/en-us/gaming/accessibility/guidelines)**：Microsoftがゲーム向けにまとめたベストプラクティス集です。23のガイドライン（XAG 101〜123）があります。この記事ではバージョン3.2を参照します[^22]

桜井さんは動画で、色覚の多様性への配慮として[画面を白黒にして確認する方法](https://www.youtube.com/watch?v=4Tfnskapqjg)を挙げています[^23]。別の動画ではアクセシビリティの手本として[『The Last of Us Part I』](https://www.youtube.com/watch?v=7iLDVKItxjk)を取り上げています[^24]。

**言えること**

#### ポイント5：色だけで区別しない

**色に加えて形や文字でも区別できるようにします。** [WCAG](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html)は、色の違いだけで情報を伝えてはいけないとしています[^20]。[Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/)も基本の項目に入れています[^21]。[XAG 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103)は、形・パターン・アイコン・文字ラベルのうち少なくとも1つを併用するよう求めています[^25]。

確認は **色覚のシミュレーションと白黒表示** で行います。色の使い方にあらかじめ配慮する考え方は、[カラーユニバーサルデザイン](https://www.pref.aichi.jp/uploaded/attachment/594675.pdf)と呼ばれます[^26]。

#### ポイント6：動き・点滅・音は、設定で調整できるようにする

**動き・点滅・音は、止めたり下げたりできるようにします。**

- 点滅：1秒間に3回を超える点滅を避ける（[WCAG 2.3.1](https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html)）[^27]。[XAG 118](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118)は、警告より原因となる表現を取り除くことを優先します[^28]
- 動き：必須でない動きは無効にできるようにする（[WCAG 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)、AAAレベル）[^29]。[XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)は、カメラシェイクなどを避けるかオフにできるようにするよう求めています[^30]
- 音：音楽・効果音・ボイスなど種類ごとに音量の調整とミュートができるようにする（[XAG 105](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105)）[^31]
- 設定は保存する（[Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/)の基本の項目）[^21]

[ブログ](https://zenn.dev/kapi0622/books/0d107732880fc8/viewer/fafd5e)も、回転するシェイクは特に酔いやすいので、量を抑えるか無効にできるようにするのが親切だと書いています[^14]。このゲームの音量設定は全体の1本です。音の種類ごとの調整には対応していません。

![設定画面（効果音、音量、振動・点滅を減らす）](https://raw.githubusercontent.com/tademushi2004/Qiita_Blog/main/public/avif/20261206_Jirai_Kaidan-20_image.avif)

### デバッグの進め方

ゲームが仕様どおりに動くかは、AIの説明ではなく次の5つで確かめました。仕様のすれ違いの事例は付録にまとめています。

1. **仕様の例をテストにする**：元資料の例をそのままテストに書きます
2. **解釈が分かれる点は、原文を渡す**：言葉の説明だけではずれます。あいこのルールは2回ずれました
3. **強さは数字で確かめる**：AI同士を戦わせて強さの順を確認します
4. **画面は自分の目で見る**：AIの説明と実際の画面が違うことがありました。画面の通し確認とスクリーンショットで確かめます
5. **一括置換のあとはテストを流す**：一括置換で必要な1行を消してしまったことがありました

### チェックリスト

AIにゲームを作ってもらったあとに、見直す項目です。

**見やすさ**

- [ ] 遊びながら見る情報が **スクロールなしで見渡せる**
- [ ] 見た目が、作品の **世界観** に合っている

**操作の手触り**

- [ ] 操作したら **すぐ反応が返る**
- [ ] 良い結果と悪い結果が **見た目と音ではっきり違う**

**アクセシビリティ**

- [ ] 色に加えて **形や文字でも区別できる**[^20][^25]
- [ ] 文字と背景の **コントラスト** が足りている[^32][^33]
- [ ] 動き・点滅・音を **設定で調整できる。** 強い点滅は使わない[^27][^29][^30][^31]

**動作の確認**

- [ ] 仕様の例を **テスト** にし、解釈が分かれる点は **原文で確認** した
- [ ] 強さや確率は **数字** で、画面や音は **自分** で確かめた

### 指摘をスキルにまとめる

ゲームを作るたびに同じ指摘をすることに気づきました。そこで指摘された点をClaude Codeのスキルにまとめました。

[スキル](https://code.claude.com/docs/en/skills)は`SKILL.md` というファイルです[^34]。先頭にYAMLのフロントマター（`name` と `description`）を書き、その下にMarkdownで指示を書きます。`description` はClaudeがスキルを自動で読み込むかを決めるときに使われます。置き場所は、すべてのプロジェクトで使うなら `~/.claude/skills/<スキル名>/SKILL.md`、そのプロジェクトだけなら `.claude/skills/<スキル名>/SKILL.md` です。

私とClaude Codeで作ったスキルの作り方は、次のとおりです。

1. 制作中に **何度も出てくる指摘** を書き留める
2. **分野ごと** に項目を分ける（進め方・見やすさ・スマホ・確認の方法など）
3. **数字で書く**（「44px以上」「コントラスト比4.5:1以上」のように）
4. **過去の失敗を一言添える**（例：「決定ボタンは見えるのに『次へ』が下に隠れる不具合があった」）
5. 冒頭に **「指摘される前に最初から満たしておくこと」** と書く

実際のスキルから一部を抜き出して、簡略化した骨組みです。実物には、公開前の確認など、ほかの分野もあります。

```markdown
---
name: webapp-build-standards
description: ウェブアプリ・ゲームを作るとき、見やすさ、スマホ対応、確認方法を毎回そろえるための基準。新しくウェブアプリやゲームを作るときに使う。
---

# ウェブアプリ制作の標準

過去の制作で毎回指摘された点をまとめました。指摘される前に最初から満たしておくこと。

## 見やすさ
- 色だけで区別しない。色・形・文字の3つで区別する
- 文字と背景のコントラスト比は、本文4.5:1以上、大きな文字3:1以上

## スマホ
- 主要な操作ボタンは、画面外に出さない（過去に、決定ボタンは見えるのに「次へ」が下に隠れる不具合があった）
- タップする対象は、縦横44px以上

## 確認の方法
- 画像を撮って、自分の目で見て確認する
- 確認できないもの（音など）は、確認できていないと正直に伝える
```

## 5. おわりに

AIが作ったつまらないゲームを面白くしてみました。

直した点は **チェックリストとスキル** にまとめました。次に作るゲームで同じ指摘をせずに済むようにするためです。

『地雷グリコ』の必勝法の分析は、別の記事にまとめています。

- [「地雷グリコ」必勝法を考える](https://qiita.com/tademushi/items/a6eb7ebb5dbd1b8384d4)

## 付録：仕様のすれ違いと失敗

<details><summary>AIとの制作で起きた仕様のすれ違いと失敗（4件）</summary>

### あいこのルールを2回間違えた

- **1回目**：あいこが何回続いたかだけを数え、どの手でのあいこかを区別していませんでした。
- **2回目**：同じ手でのあいこが5回連続したかを数えるように直しました。ただし5回連続したあとに進める人の段数を、その手の段数にしていました。原作ではゴールに近いほうが3段か6段を好きに選べます。
- **見つけ方**：私が原作の文章をAIに貼って指摘しました。
- **対策**：解釈が分かれる点は原作の文章をAIに渡します。

### 3の倍数が縦にそろわなかった

- **起きたこと**：AIは「3の倍数が縦にそろいます」と説明しました。実際の画面ではずれていました。
- **直し方**：スタートを2マス分にして、そろえました。
- **対策**：AIの説明を信じず画面を自分の目で確かめます。

### 著者名を間違えた

- **起きたこと**：初期のREADMEなどで原作の著者名が間違っていました。
- **見つけ方**：私が気づいて指摘しました。
- **対策**：著者名などの固有名詞はAIに任せず自分で調べて確かめます。

### 一括置換で必要な1行が消えた

- **起きたこと**：一括置換のコマンド（`sed`）で必要な1行（`const opp = other(me);`）も消えました。CPUが相手の地雷の位置を推定する処理（`updateBelief`）の一部でした。
- **直し方**：消えた行を元に戻しました。
- **対策**：一括置換の後は必ずテストを実行します。

</details>

> 本作および本記事は、青崎有吾『地雷グリコ』（KADOKAWA）に着想を得た非公式のファンメイドで、原作・出版社・著者とは無関係です。原作のキャラクター名・イラスト・本文は使っていません。記事内の勝率などの数値は記載した条件でのシミュレーション結果です。

[^1]: 青崎有吾 (2026). 『地雷グリコ』 KADOKAWA（角川文庫）.
[^2]: 加藤聡, "ロービジョンケアとは―視覚障害によって日常生活が困難な方への支援", MEDICAL NOTE. https://medicalnote.jp/contents/160601-001-YR (参照 2026-12-03)
[^3]: Gustavo M. Machado, Manuel M. Oliveira, Leandro A. F. Fernandes (2009). "A Physiologically-based Model for Simulation of Color Vision Deficiency", IEEE Transactions on Visualization and Computer Graphics, 15(6), 1291–1298. 行列は著者のページ（https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html）のTable 1による (参照 2026-12-03)
[^4]: 桜井政博, "桜井政博のゲーム作るには", YouTube. https://www.youtube.com/@sora_sakurai_jp (参照 2026-12-03)
[^5]: Steve Swink (2009). 『Game Feel: A Game Designer's Guide to Virtual Sensation』 Morgan Kaufmann.
[^6]: Martin Jonasson, Petri Purho, "Juice It or Lose It", GDC Europe 2012. https://gdcvault.com/play/1016487/Juice-It-or-Lose (参照 2026-12-03)
[^7]: Jan Willem Nijman, "The Art of Screenshake", 2013. https://www.youtube.com/watch?v=AJdEqssNZ-U (参照 2026-12-03)
[^8]: カピ, "「動くが面白くない」を解決するGame Feelガイド", Zenn. https://zenn.dev/kapi0622/books/0d107732880fc8 (参照 2026-12-03)
[^9]: 桜井政博, "大事と小事を見分ける【グラフィック】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=u3phczQfi90 (参照 2026-12-03)
[^10]: 桜井政博, "大事なものをより大きく 【UI】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=An29jZOqyGY (参照 2026-12-03)
[^11]: 桜井政博, "わかりやすさとスタイル性 【UI】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=0Va3ue6Qk-0 (参照 2026-12-03)
[^12]: 桜井政博, "メニューは世界を語る 【UI】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=hjIGxUHEokY (参照 2026-12-03)
[^13]: カピ, "Game Feelとは何か", Zenn. https://zenn.dev/kapi0622/books/0d107732880fc8/viewer/f809cc (参照 2026-12-03)
[^14]: カピ, "私の考える、手触りを構成する6つの軸", Zenn. https://zenn.dev/kapi0622/books/0d107732880fc8/viewer/fafd5e (参照 2026-12-03)
[^15]: 桜井政博, "大事なところはストップ! 【仕様】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=APOD1fmwPaM (参照 2026-12-03)
[^16]: 桜井政博, "重要度で効果音バランスを取る 【サウンド】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=Zf8o_0J3p-o (参照 2026-12-03)
[^17]: 桜井政博, "やり過ぎてちょうどよい 【モーション】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=IUK8_lZrb-I (参照 2026-12-03)
[^18]: 桜井政博, "画面振動 【エフェクト】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=2PiaksTjLHM (参照 2026-12-03)
[^19]: カピ, "なぜ「気持ちいい」のか — フィードバック・フロー・多感覚の同期", Zenn. https://zenn.dev/kapi0622/books/0d107732880fc8/viewer/184bac (参照 2026-12-03)
[^20]: W3C, "Understanding Success Criterion 1.4.1: Use of Color", WCAG 2.1. https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html (参照 2026-12-03)
[^21]: Game Accessibility Guidelines, "Full list". https://gameaccessibilityguidelines.com/full-list/ (参照 2026-12-03)
[^22]: Microsoft, "Xbox Accessibility Guidelines", Microsoft Learn. https://learn.microsoft.com/en-us/gaming/accessibility/guidelines (参照 2026-12-03)
[^23]: 桜井政博, "色が薄れた世界 【企画・ゲーム設計】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=4Tfnskapqjg (参照 2026-12-03)
[^24]: 桜井政博, "いまどきの親切設計 【UI】", 桜井政博のゲーム作るには（YouTube）. https://www.youtube.com/watch?v=7iLDVKItxjk (参照 2026-12-03)
[^25]: Microsoft, "Xbox Accessibility Guideline 103: Additional channels for visual and audio cues", Microsoft Learn. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103 (参照 2026-12-03)
[^26]: 愛知県福祉局福祉部障害福祉課 (2025改訂). 『視覚情報のユニバーサルデザインガイドブック』（監修・資料提供：NPO法人カラーユニバーサルデザイン機構）. https://www.pref.aichi.jp/uploaded/attachment/594675.pdf (参照 2026-12-03)
[^27]: W3C, "Understanding Success Criterion 2.3.1: Three Flashes or Below Threshold", WCAG 2.1. https://www.w3.org/WAI/WCAG21/Understanding/three-flashes-or-below-threshold.html (参照 2026-12-03)
[^28]: Microsoft, "Xbox Accessibility Guideline 118: Photosensitivity", Microsoft Learn. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118 (参照 2026-12-03)
[^29]: W3C, "Understanding Success Criterion 2.3.3: Animation from Interactions", WCAG 2.1. https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html (参照 2026-12-03)
[^30]: Microsoft, "Xbox Accessibility Guideline 117: Visual distractions and motion settings", Microsoft Learn. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117 (参照 2026-12-03)
[^31]: Microsoft, "Xbox Accessibility Guideline 105: Audio accessibility", Microsoft Learn. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105 (参照 2026-12-03)
[^32]: W3C, "Understanding Success Criterion 1.4.3: Contrast (Minimum)", WCAG 2.1. https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html (参照 2026-12-03)
[^33]: Microsoft, "Xbox Accessibility Guideline 102: Contrast", Microsoft Learn. https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102 (参照 2026-12-03)
[^34]: Anthropic, "Extend Claude with skills", Claude Code Docs. https://code.claude.com/docs/en/skills (参照 2026-12-03)
