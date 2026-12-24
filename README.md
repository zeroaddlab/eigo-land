# えいごランド

幼児向けの英単語学習アプリです（v2.11.0）。ブラウザーだけで動き、ホーム画面に追加するとアプリのように使えます。

- 公開先：`https://<Organization名>.github.io/<リポジトリ名>/`
- 学習記録やシール帳は、**使っている端末のブラウザー内だけ**に保存します。サーバーへは送信しません。
- 一度音声を読み込めば、オフラインでも使えます。

変更履歴は [CHANGELOG.md](CHANGELOG.md) を参照してください。

---

## ファイル構成

リポジトリの直下（公開するフォルダー）に、次のファイルを置きます。

| ファイル | 内容 | 備考 |
|---|---|---|
| `index.html` | アプリ本体 | |
| `sw.js` | オフライン用（Service Worker） | `index.html` と同じ場所に置く |
| `words.js` | 英単語データ | |
| `emoji-pack.js` | 絵文字画像（Fluent Emoji） | |
| `manifest.webmanifest` | ホーム画面に追加するための設定 | |
| `icons/` | アイコン（`favicon-32.png`、`icon-192.png`、`icon-512.png`、`icon-maskable-512.png`、`apple-touch-icon.png`） | フォルダーごと置く |
| `audio/` | 英単語の音声 | ファイル名は `words.js` の `fileOf` の規則に合わせる |
| `README.md` / `CHANGELOG.md` | 説明と変更履歴 | アプリの動作には不要 |

---

## 保存データ

### 同じ Organization の別アプリとの関係

同じ Organization 配下の GitHub Pages（例：計算アプリ）は、ブラウザーの保存領域（localStorage・Cache Storage など）を共有します。
混ざらないように、このアプリの保存データにはすべて接頭辞を付けています。

- localStorage のキー：`eigoland:` で始まる名前
- オフライン用キャッシュ：`eigoland-` で始まる名前
- 一括削除（`clear()`）は使わず、このアプリのデータだけを1件ずつ削除します

localStorage の容量（約5MiB）は別アプリと共有です。保存に失敗したときは、画面にお知らせが出ます。

### 保存先の一覧

| 保存先 | 名前 | 内容 |
|---|---|---|
| localStorage | `eigoland:progress` | 学習記録・シール獲得状況 |
| localStorage | `eigoland:settings` | 名前・ステップ・新出語数 |
| localStorage | `eigoland:sticker-emojis` / `eigoland:sticker-order` | シールの絵文字差し替え・画像の入れ替え |
| localStorage | `eigoland:voice` / `eigoland:jp` / `eigoland:audio-check` | 音声・表示の設定、音声チェックの結果 |
| localStorage | `eigoland:active-lesson` | 学習途中の状態 |
| localStorage | `eigoland:sticker-names` / `eigoland:migrated-v1` | 旧版のシール名（読み込みのみ）／引き継ぎ完了の印 |
| IndexedDB | `eigo-land-sticker-images` | アップロードしたシール画像 |
| Cache Storage | `eigoland-app-v<版>` | アプリ本体（版を上げるたびに入れ替わる） |
| Cache Storage | `eigoland-audio-v1` | 英単語の音声（アプリを更新しても残る） |

v2.9.0 以前のキー（`eigo-land-*`）は、初回起動時に自動で新しい名前へ引き継ぎます。

### オフラインで音声を使う

オンラインの状態で、⚙️ せってい →「🔍 音声をチェック」を1回実行してください。
音声が端末に保存され、以後はオフラインでも再生できます。

### バックアップ（端末の変更・移行）

⚙️ せってい →「💾 バックアップ」から操作します。

| ボタン | 内容 |
|---|---|
| 📤 まとめて エクスポート（おすすめ） | シール帳・学習記録・学習ステップを1つの JSON に保存 |
| 🎀 シール帳だけ エクスポート | シール帳だけを保存 |
| 📥 インポート | どちらのファイルも読み込める（現在のデータを上書き） |

- 名前と音声設定はバックアップに含みません。復元後に入れ直してください。
- 音声はバックアップに含みません。移行先で「音声をチェック」を実行してください。

---

## Netlify からの移行手順

保存データは URL（ドメイン）ごとに分かれているため、Netlify 版のデータは GitHub Pages 版から直接は読めません。一度エクスポートして移します。

1. Netlify に **v2.9.0**（エクスポート機能付き）をデプロイする
2. 対象の端末で Netlify 版を開き、⚙️ せってい →「📤 まとめて エクスポート（おすすめ）」
3. 同じ端末で GitHub Pages 版を開き、⚙️ せってい →「📥 インポート」で保存したファイルを選ぶ
4. 名前を入れ直し、オンラインで「🔍 音声をチェック」を実行する
5. 学習記録・シール帳を確認したら、ホーム画面のアイコンを GitHub Pages 版に切り替える

> エクスポートが終わるまで、Netlify 版のアプリやブラウザーのデータは削除しないでください。

---

## 似ている単語（v2.10.4）

hand／arm、foot／leg、sister／brother、walk／run は、「あたらしい ことば」・答えのあと・ことばずかんで「にているよ。ちがいを おうちの ひとに きいてみよう」と表示します。問題を解いている最中は表示しません。対象は words.js の SIMILAR_GROUPS で変更できます。

## やってみよう（v2.11.0）

うごきの ことば（jump・run・walk・sleep・eat・drink・dance・swim）は、英語を聞いて体を動かす「やってみよう」で遊びます。正解・不正解の判定はなく、「できた！」を押すと ほめる演出が出ます（学習記録の正答数には数えません）。

- きょうの えいご：ステップ5「いってみよう」で、うごきの ことばは「やってみよう」の形で出ます
- えいごゲーム：「やってみよう」を追加（うごきの ことばに1つ以上 出会うと遊べます）
- 室内で安全に遊べるよう、「その ばで かけあし」など その場での やりかたを表示します（words.js の DO_HOW で変更できます）
- 「おうちに かえそう」は「きいて タッチ」と内容が重なるため、v2.11.0 で削除しました

## クレジット

絵文字画像に [Fluent Emoji](https://github.com/microsoft/fluentui-emoji)（© Microsoft Corporation、MIT License）を使用しています。
