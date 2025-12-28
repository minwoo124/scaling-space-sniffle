import React from 'react';

export default function CharacterEditor({ character, onChange }) {
  function update(field, value) {
    onChange({ ...character, [field]: value });
  }

  return (
    <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
      <h3>캐릭터 편집</h3>
      <div>
        <label>이름: </label>
        <input value={character.name} onChange={(e) => update('name', e.target.value)} />
      </div>
      <div style={{ marginTop: 8 }}>
        <label>목표: </label>
        <input value={character.goals?.[0] || ''} onChange={(e) => update('goals', [e.target.value])} />
      </div>
      <div style={{ marginTop: 8 }}>
        <label>메모: </label>
        <input value={character.notes || ''} onChange={(e) => update('notes', e.target.value)} />
      </div>
    </div>
  );
}
