import React from 'react';

export default function CharactersList({ characters = [], onSelect, onDelete, onEdit, selectedIds, toggleSelect, simBaseYear, relationships = [] }) {
  console.log('[Render] CharactersList', characters.length);
  // refs for measuring rows to draw lines
  const containerRef = React.useRef(null);
  const rowRefs = React.useRef({});
  const [positions, setPositions] = React.useState({});

  React.useLayoutEffect(() => {
    const obj = {};
    const container = containerRef.current;
    if (!container) return;
    Object.keys(rowRefs.current).forEach((id) => {
      const el = rowRefs.current[id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const c = container.getBoundingClientRect();
      obj[id] = { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 };
    });

    // Only update positions if there is a real difference to avoid infinite re-renders
    setPositions((prev) => {
      const prevKeys = Object.keys(prev || {});
      const nextKeys = Object.keys(obj);
      if (prevKeys.length !== nextKeys.length) return obj;
      for (let i = 0; i < nextKeys.length; i++) {
        const k = nextKeys[i];
        const p = prev[k];
        const n = obj[k];
        if (!p || p.x !== n.x || p.y !== n.y) return obj;
      }
      return prev; // unchanged
    });
  }, [characters, relationships]);

  return (
    <div className="panel" style={{ position: 'relative' }} ref={containerRef}>
      <h4>저장된 캐릭터</h4>
      {/* SVG overlay for relationship lines */}
      <svg style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {relationships.map((rel) => {
          const a = positions[rel.sourceId];
          const b = positions[rel.targetId];
          if (!a || !b) return null;
          return (
            <line key={rel.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={rel.color || '#fff'} strokeWidth={2} opacity={0.6} />
          );
        })}
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {characters.length === 0 && <div style={{ color: '#666' }}>없음</div>}
        {characters.map((c) => {
          const computedAge = typeof c.birthYear === 'number' && typeof simBaseYear === 'number' ? simBaseYear - c.birthYear : c.age;
          return (
            <div key={c.id} ref={(el) => (rowRefs.current[c.id] = el)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: 8, background: c.color || 'rgba(255,255,255,0.02)' }}>
              <input type="checkbox" checked={selectedIds.includes(c.id)} onChange={() => toggleSelect(c.id)} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><div style={{ width: 10, height: 10, borderRadius: 3, background: c.color || '#FFD6E0', border: '1px solid rgba(0,0,0,0.08)' }} /> <div style={{ fontWeight: 700 }}>{c.name || '무명'}</div> {c.locked && <span style={{ fontSize: 12, color: '#999', marginLeft: 8 }}>🔒 고정</span>}</div>
                <div style={{ fontSize: 12, color: '#071018' }}>{c.mbti || ''} {c.gender ? `· ${c.gender}` : ''} {computedAge ? `· ${computedAge}세` : ''} {typeof c.birthYear === 'number' ? `· 출생 ${c.birthYear}` : ''}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => onEdit(c.id)}>편집</button>
              {c.locked ? (
                <button disabled title="저장된 항목은 삭제할 수 없습니다">삭제 불가</button>
              ) : (
                <button onClick={() => onDelete(c.id)}>삭제</button>
              )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
