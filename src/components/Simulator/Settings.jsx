import React, { useState, useEffect } from 'react';

export default function Settings({ mode, setMode, apiKey, setApiKey }) {
  const [localKey, setLocalKey] = useState(apiKey || '');

  useEffect(() => setLocalKey(apiKey || ''), [apiKey]);

  function saveKey() {
    setApiKey(localKey);
    try {
      localStorage.setItem('OPENROUTER_API_KEY', localKey);
      alert('API 키가 저장되었습니다 (localStorage).');
    } catch (e) {
      console.error(e);
    }
  }

  function clearKey() {
    setLocalKey('');
    setApiKey('');
    localStorage.removeItem('OPENROUTER_API_KEY');
  }

  return (
    <div style={{ padding: 8, border: '1px solid #eee', borderRadius: 6, marginTop: 12 }}>
      <h4>설정</h4>
      <div style={{ marginBottom: 8 }}>
        <label>모드: </label>
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="mock">Mock (빠른 시뮬레이션)</option>
          <option value="openrouter">OpenRouter (DeepSeek)</option>
        </select>
      </div>

      <div style={{ marginBottom: 8 }}>
        <label>OpenRouter API Key: </label>
        <input
          style={{ width: '100%' }}
          type="password"
          value={localKey}
          onChange={(e) => setLocalKey(e.target.value)}
          placeholder="여기에 붙여넣기"
        />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={saveKey}>저장</button>
        <button onClick={clearKey}>지우기</button>
      </div>
    </div>
  );
}
