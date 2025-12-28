import React from 'react';

export default function BehaviorLog({ log }) {
  return (
    <div style={{ maxHeight: 300, overflow: 'auto', textAlign: 'left' }}>
      <h3>행동 로그</h3>
      <ul>
        {log.map((a, i) => (
          <li key={i} style={{ marginBottom: 8 }}>
            <strong>#{a.step}</strong> <em style={{ color: '#2b6cb0' }}>{a.characterName || a.characterId}</em> [{a.emotion}] {a.text}
            <div style={{ fontSize: 11, color: '#666' }}>{a.timestamp}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
