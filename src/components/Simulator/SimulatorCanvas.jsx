import React from 'react';

export default function SimulatorCanvas({ characters = [], lastAction }) {
  const activeCount = (characters || []).length;
  const names = (characters || []).map((c) => c.name || '무명').join(', ');

  return (
    <div style={{ padding: 12, border: '1px solid #ddd', borderRadius: 6, minHeight: 120 }}>
      <h3>시뮬레이션 뷰</h3>
      <div style={{ fontSize: 18, marginTop: 8 }}>
        {activeCount > 0 ? `${activeCount}명 활성: ${names}` : '활성 캐릭터가 없습니다'}
      </div>
      <div style={{ marginTop: 12, color: '#333' }}>
        <strong>최근 행동:</strong>
        <div style={{ marginTop: 6 }}>{lastAction ? `${lastAction.characterName || lastAction.characterId}: ${lastAction.text} [${lastAction.emotion}]` : '아직 없음'}</div>
      </div>
    </div>
  );
}
