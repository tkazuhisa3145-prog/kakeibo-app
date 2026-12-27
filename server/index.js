import path from 'node:path';
import express from 'express';
import { readReceipt, ReceiptError } from './receipt.js';

// PORTは開発ツールが画面用に設定することがあるため、API_PORTを使う
const PORT = Number(process.env.API_PORT) || 3001;
const MEDIA_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const app = express();

// レシート画像を受け取り、読み取り結果を返す
app.post('/api/receipts', express.json({ limit: '10mb' }), async (req, res) => {
  const { data, mediaType } = req.body ?? {};
  if (typeof data !== 'string' || !data || !MEDIA_TYPES.includes(mediaType)) {
    throw new ReceiptError(400, '画像ファイル（JPEG・PNG・WebP・GIF）を送信してください。');
  }
  res.json(await readReceipt({ data, mediaType }));
});

// npm run build 後は、画面もこのサーバーから配信する
app.use(express.static(path.join(import.meta.dirname, '../dist')));

// エラーは必ずJSONで返し、内部の詳細は画面に出さない
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ReceiptError) return res.status(error.status).json({ error: error.message });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: '画像が大きすぎます。' });
  console.error(error);
  res.status(error.status ?? 500).json({ error: 'サーバーでエラーが発生しました。' });
});

// APIキーを使うため、このPC以外からは接続できないようにする
app.listen(PORT, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log(`サーバー起動: http://127.0.0.1:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) console.warn('警告: .env の ANTHROPIC_API_KEY が未設定です');
});
