# CLAUDE.md

レシート画像をClaude APIで読み取り、支出をカテゴリ別・月別に集計する家計簿Webアプリ。React（Vite）+ Express、JavaScript（ESM）。

## コマンド

- `npm run dev`: 画面（5173）とAPIサーバー（3001）を同時に起動
- `npm test`: テスト（`node:test`）
- `node --test src/lib/stats.test.js`: テストを1ファイルだけ実行
- `npm run build` → `npm start`: ビルドした画面をExpressから配信（3001）

リンターは導入していない。変更後は `npm test` と `npm run build` を通す。

## データの流れ

1. `src/lib/api.js`: 画像を長辺2576px以下のJPEGに変換し、base64で `POST /api/receipts` に送る
2. `server/receipt.js`: 構造化出力（Zodスキーマ）でClaudeに読み取らせる
3. `ReceiptReview.jsx`: 利用者が確認・修正して登録する（自動では保存しない）
4. `src/lib/useStoredItems.js`: ローカルストレージの `kakeibo-items` に保存する

保存する明細の形は `{ id, name, amount, category, date: 'YYYY-MM-DD', store }`。`amount` は円の整数で、値引きは負の数。

## 守ること

- コメントと画面の文言は日本語で書く。
- Claude APIはサーバーからだけ呼ぶ。キーは `.env` の `ANTHROPIC_API_KEY` に置き、コードやコミットに含めない。`VITE_` で始まる環境変数はブラウザに公開されるため、キーに使わない。
- モデルはClaude Haikuの最新版を使う（`server/receipt.js` の `MODEL`）。
- サーバーは認証がないため `127.0.0.1` だけで待ち受ける。外部に公開するなら、先に認証を追加する。
- 利用者に見せるエラーは `ReceiptError` で投げる。それ以外の詳細はサーバーのログにだけ出す。

## 変更時の注意

- `src/lib/categories.js` と `src/lib/stats.js` はサーバーからも読み込む。ブラウザ専用のAPIやJSXを入れない。
- カテゴリを変えるときは、`categories.js` と `server/receipt.js` の `SYSTEM_PROMPT` にある分類基準を両方直す。
- 既存のカテゴリ名を変更・削除すると、その名前で保存済みの明細は読み込み時に除外される（元データは `kakeibo-items-backup` に退避）。移行処理を合わせて用意する。
- 読み取り結果は実際のAPIを呼ばないと確かめられない。画面だけを確認するなら、`ANTHROPIC_BASE_URL` を模擬サーバーに向ける。
- サーバーの起動コマンドにある `--use-system-ca` は外さない。Nortonなどのセキュリティソフトが通信を検査する環境では、これがないとClaude APIへの接続が証明書エラー（`UNABLE_TO_VERIFY_LEAF_SIGNATURE`）になる。
