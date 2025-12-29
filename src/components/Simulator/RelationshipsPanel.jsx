import React, { useState } from 'react';

export default function RelationshipsPanel({ characters = [], relationships = [], onAdd, onUpdate, onRemove }) {
  console.log('[Render] RelationshipsPanel', relationships.length, characters.length);
  const [form, setForm] = useState({ sourceId: '', targetId: '', name: '', phrase: '', description: '' });

  function submit() {
    if (!form.sourceId || !form.targetId) return alert('관계의 두 캐릭터를 모두 선택하세요');
    if (form.sourceId === form.targetId) return alert('동일한 캐릭터와의 관계는 만들 수 없습니다');
    onAdd && onAdd({ ...form });
    setForm({ sourceId: '', targetId: '', name: '', phrase: '', description: '' });
  }

  return (
    <div className="panel">
      <h3>관계 (Relationships)</h3>
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={form.sourceId} onChange={(e) => setForm((s) => ({ ...s, sourceId: e.target.value }))} style={{ flex: 1 }}>
            <option value="">출발 캐릭터 선택</option>
            {characters.map((c) => (<option key={c.id} value={c.id}>{c.name || c.id}</option>))}
          </select>
          <select value={form.targetId} onChange={(e) => setForm((s) => ({ ...s, targetId: e.target.value }))} style={{ flex: 1 }}>
            <option value="">도착 캐릭터 선택</option>
            {characters.map((c) => (<option key={c.id} value={c.id}>{c.name || c.id}</option>))}
          </select>
        </div>
        <input placeholder="관계 이름(예: 친구, 라이벌)" value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} />
        <input placeholder="간단 설명" value={form.phrase} onChange={(e) => setForm((s) => ({ ...s, phrase: e.target.value }))} />
        <textarea placeholder="자세한 설명" value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={submit}>관계 추가</button>
        </div>

        <div>
          <h4>저장된 관계</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {relationships.length === 0 && <div className="small">관계가 없습니다.</div>}
            {relationships.map((r) => (
              <div key={r.id} className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{r.name || `${r.sourceName || r.sourceId} → ${r.targetName || r.targetId}`}</div>
                  <div className="small">{r.phrase}</div>
                  <div style={{ marginTop: 6 }}>{r.description}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => onRemove && onRemove(r.id)}>삭제</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
