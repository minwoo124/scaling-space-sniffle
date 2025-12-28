import React, { useState, useEffect } from 'react';

export default function CharacterEditor({ character: initial = {}, onSave, onCancel }) {
  const [local, setLocal] = useState({
    id: initial.id || `c_${Date.now()}`,
    name: initial.name || '',
    traits: initial.traits || {},
    goals: initial.goals || [],
    notes: initial.notes || '',
    mbti: initial.mbti || '',
    gender: initial.gender || '',
    sexualOrientation: initial.sexualOrientation || '',
    narrative: initial.narrative || '',
    appearance: initial.appearance || ''
  });

  useEffect(() => setLocal({
    id: initial.id || `c_${Date.now()}`,
    name: initial.name || '',
    traits: initial.traits || {},
    goals: initial.goals || [],
    notes: initial.notes || '',
    mbti: initial.mbti || '',
    gender: initial.gender || '',
    sexualOrientation: initial.sexualOrientation || '',
    narrative: initial.narrative || '',
    appearance: initial.appearance || ''
  }), [initial]);

  function update(field, value) {
    setLocal((s) => ({ ...s, [field]: value }));
  }

  function save() {
    onSave(local);
  }

  return (
    <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
      <h3>캐릭터 편집</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div>
          <label>이름: </label>
          <input value={local.name} onChange={(e) => update('name', e.target.value)} />
        </div>
        <div>
          <label>MBTI: </label>
          <input value={local.mbti} onChange={(e) => update('mbti', e.target.value)} placeholder="예: INTP" />
        </div>
        <div>
          <label>성별: </label>
          <select value={local.gender} onChange={(e) => update('gender', e.target.value)}>
            <option value="">선택 안 함</option>
            <option value="female">female</option>
            <option value="male">male</option>
            <option value="non-binary">non-binary</option>
            <option value="other">other</option>
          </select>
        </div>
        <div>
          <label>성적 지향: </label>
          <select value={local.sexualOrientation} onChange={(e) => update('sexualOrientation', e.target.value)}>
            <option value="">선택 안 함</option>
            <option value="heterosexual">heterosexual</option>
            <option value="gay">gay</option>
            <option value="bisexual">bisexual</option>
            <option value="pansexual">pansexual</option>
            <option value="other">other</option>
          </select>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label>목표: </label>
          <input value={local.goals?.[0] || ''} onChange={(e) => update('goals', [e.target.value])} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label>메모: </label>
          <input value={local.notes} onChange={(e) => update('notes', e.target.value)} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label>서사 (narrative): </label>
          <textarea value={local.narrative} onChange={(e) => update('narrative', e.target.value)} style={{ width: '100%', minHeight: 60 }} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label>외관 (appearance): </label>
          <textarea value={local.appearance} onChange={(e) => update('appearance', e.target.value)} style={{ width: '100%', minHeight: 60 }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button onClick={save}>저장</button>
        {onCancel && <button onClick={onCancel}>취소</button>}
      </div>
    </div>
  );
}
