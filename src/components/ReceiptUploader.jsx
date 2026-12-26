import { useState } from 'react';
import { requestReceipt } from '../lib/api.js';

// レシート画像の選択と読み取り
export default function ReceiptUploader({ onRead }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file || loading) return;
    setLoading(true);
    setError('');
    try {
      onRead(await requestReceipt(file));
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <label
        className={`dropzone${loading ? ' loading' : ''}`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files[0]);
        }}
      >
        <input
          type="file"
          accept="image/*"
          disabled={loading}
          onChange={(e) => {
            handleFile(e.target.files[0]);
            e.target.value = ''; // 同じ画像をもう一度選べるようにする
          }}
        />
        <strong role="status">{loading ? '読み取っています…' : 'レシート画像を選択'}</strong>
        <span>{loading ? 'しばらくお待ちください' : 'ここにドラッグ＆ドロップもできます'}</span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
