import React from 'react';

export default function BehaviorLog({ log }) {
  return (
    <div style={{ maxHeight: 200, overflow: 'auto', textAlign: 'left' }}>
      <h3>행동 로그</h3>
      <ul>
        {log.map((a, i) => (
          <li key={i} style={{ marginBottom: 6 }}>
            <strong>#{a.step}</strong> [{a.emotion}] {a.text}
            <div style={{ fontSize: 11, color: '#666' }}>{a.timestamp}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
