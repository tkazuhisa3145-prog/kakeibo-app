// Claudeが縮小せずに読める長辺の上限（px）
const MAX_EDGE = 2576;

// 画像を縮小してJPEGのbase64文字列に変換する（スマホ写真の送信量を抑える）
async function toJpegBase64(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('この画像形式は開けません。JPEGまたはPNGでお試しください。');
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  // 透過PNGの背景が黒くならないよう白で塗る
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
}

// 画像をバックエンドに送り、読み取り結果を受け取る
export async function requestReceipt(file) {
  const data = await toJpegBase64(file);
  let response;
  try {
    response = await fetch('/api/receipts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data, mediaType: 'image/jpeg' }),
    });
  } catch {
    throw new Error('サーバーに接続できません。起動しているか確認してください。');
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    throw new Error(body?.error ?? 'サーバーに接続できません。起動しているか確認してください。');
  }
  return body;
}
