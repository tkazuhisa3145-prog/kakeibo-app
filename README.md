# レシート家計簿

レシート画像をClaude APIで読み取り、カテゴリ別・月別に集計するWebアプリです。

## 使い方

Node.js 22.15 以上が必要です。

1. `npm install`
2. `.env.example` を `.env` にコピーし、`ANTHROPIC_API_KEY` に [Claude Console](https://platform.claude.com/) で発行したAPIキーを設定
3. `npm run dev` を実行し、http://localhost:5173 を開く

開発サーバーを使わない場合は、`npm run build` のあと `npm start` を実行し、http://127.0.0.1:3001 を開きます。
保存データはURL（ポート）ごとに分かれるため、普段使う起動方法はどちらかに揃えてください。

## 構成

| 場所 | 役割 |
|---|---|
| `server/` | Express。Claude API（`claude-haiku-5-5`）の呼び出し |
| `src/components/` | 画面（アップロード・確認・グラフ・一覧） |
| `src/lib/` | カテゴリ定義・集計・ローカルストレージ保存 |

## データの扱い

- 明細はブラウザのローカルストレージだけに保存されます。ブラウザのデータを消去すると失われます。
- レシート画像は読み取りのためAnthropicのAPIに送信されます。アプリ内には保存しません。
- サーバーはこのPCからのみ接続できます。外部に公開する場合は、認証の追加が必要です。
