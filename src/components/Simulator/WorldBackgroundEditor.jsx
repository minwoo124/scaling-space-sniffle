import React, { useState } from 'react';

export default function WorldBackgroundEditor({ value = '', onSave, onClose }) {
  const [local, setLocal] = useState(value || '');

  return (
    <div className="panel" style={{ marginTop: 8 }}>
      <h4>세계관 배경</h4>
      <textarea value={local} onChange={(e) => setLocal(e.target.value)} style={{ width: '100%', minHeight: 160, padding: 8 }} placeholder="세계관/설정의 주요 설명을 입력하세요 (AI 해석에 사용됩니다)" />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button onClick={() => { onSave && onSave(local); }}>저장</button>
        <button onClick={() => { onClose && onClose(); }}>닫기</button>
      </div>
    </div>
  );
}
