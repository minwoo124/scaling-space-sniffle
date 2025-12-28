import React from 'react';

export default function CharactersList({ characters, onSelect, onDelete, onEdit, selectedIds, toggleSelect }) {
  return (
    <div style={{ border: '1px solid #eee', padding: 8, borderRadius: 6 }}>
      <h4>저장된 캐릭터</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {characters.length === 0 && <div style={{ color: '#666' }}>없음</div>}
        {characters.map((c) => (
          <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px dashed #f1f1f1', paddingBottom: 6 }}>
            <input type="checkbox" checked={selectedIds.includes(c.id)} onChange={() => toggleSelect(c.id)} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: '600' }}>{c.name || '무명'}</div>
              <div style={{ fontSize: 12, color: '#666' }}>{c.mbti || ''} {c.gender ? `· ${c.gender}` : ''}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => onEdit(c.id)}>편집</button>
              <button onClick={() => onDelete(c.id)}>삭제</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
