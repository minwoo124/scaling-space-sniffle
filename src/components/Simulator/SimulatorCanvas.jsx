import React from 'react';

export default function SimulatorCanvas({ character, lastAction }) {
  return (
    <div style={{ padding: 12, border: '1px solid #ddd', borderRadius: 6, minHeight: 120 }}>
      <h3>시뮬레이션 뷰</h3>
      <div style={{ fontSize: 18, marginTop: 8 }}>
        {character.name || '무명의 캐릭터'}
      </div>
      <div style={{ marginTop: 12, color: '#333' }}>
        <strong>최근 행동:</strong>
        <div style={{ marginTop: 6 }}>{lastAction ? `${lastAction.text} [${lastAction.emotion}]` : '아직 없음'}</div>
      </div>
    </div>
  );
}
