import React, { useMemo, useState } from 'react';

// Simple horizontal timeline view. Events are objects: { id, year (number), month?, day?, title, description, characterId? }
export default function Timeline({ characters = [], worldEvents = [], onAddWorldEvent, onUpdateWorldEvent, onRemoveWorldEvent }) {
  console.log('[Render] Timeline');
  const events = useMemo(() => {
    const charEvents = (characters || []).flatMap((c) => (c.timeline || []).map((t) => ({ ...t, title: t.title || c.name, characterName: c.name, characterId: c.id, characterColor: c.color })));
    return [...(worldEvents || []), ...charEvents];
  }, [characters, worldEvents]);

  // determine year range
  const years = events.map((e) => (typeof e.year === 'number' ? e.year : 0));
  const minYear = Math.min(0, ...(years.length ? years : [0]));
  const maxYear = Math.max(0, ...(years.length ? years : [0]));
  const span = Math.max(1, maxYear - minYear);

  // visual width in px per year
  const [pxPerYear, setPxPerYear] = useState(30);
  const totalWidth = (span + 10) * pxPerYear; // add padding

  const [selected, setSelected] = useState(null);

  // group events by year to compute stacking offsets
  const yearGroups = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      const y = typeof e.year === 'number' ? e.year : 0;
      if (!map[y]) map[y] = [];
      map[y].push(e);
    });
    return map;
  }, [events]);

  return (
    <div>
      <h3>타임라인 (시뮬레이션 기준년 0)</h3>
      <div className="panel">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <label className="small">줌</label>
            <button onClick={() => setPxPerYear((p) => Math.max(6, p - 4))}>-</button>
            <input type="range" min="6" max="80" value={pxPerYear} onChange={(e) => setPxPerYear(Number(e.target.value))} />
            <button onClick={() => setPxPerYear((p) => Math.min(120, p + 4))}>+</button>
            <div className="small">{pxPerYear}px/년</div>
          </div>
          <AddWorldEvent onAdd={onAddWorldEvent} />
        </div>

        <div style={{ overflowX: 'auto', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: 12 }}>
          <div style={{ position: 'relative', height: 140, width: Math.max(600, totalWidth) }}>
            {/* horizontal baseline */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 60, height: 1, background: 'rgba(255,255,255,0.04)' }} />
            {/* center 0 vertical line */}
            <div style={{ position: 'absolute', left: `${(-minYear) * pxPerYear}px`, top: 0, bottom: 0, width: 2, background: 'rgba(255,255,255,0.04)' }} />

            {events.map((e) => {
              const year = typeof e.year === 'number' ? e.year : 0;
              const left = ((year - minYear) * pxPerYear) - 8; // center marker (small)
              const group = yearGroups[year] || [];
              const idx = group.findIndex((g) => g.id === e.id);
              const offset = (idx - (group.length - 1) / 2) * 18; // vertical stack spacing
              const top = 60 + offset;
              const color = e.characterColor || 'var(--accent-purple)';
              const isWorld = !e.characterId;
              const markerColor = isWorld ? (e.color || 'var(--accent-yellow)') : color;

              return (
                <div key={e.id} title={`${e.title} (${e.year})`} style={{ position: 'absolute', left: left, top: top, width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <div onClick={() => setSelected({ ...e, left, top })} style={{ width: 12, height: 12, borderRadius: 6, background: markerColor, border: '2px solid rgba(0,0,0,0.15)' }} />
                </div>
              );
            })}

            {selected && (
              <div style={{ position: 'absolute', left: Math.max(10, selected.left + 20), top: selected.top - 8, minWidth: 220, zIndex: 30 }}>
                <div className="panel" style={{ padding: 8 }}>
                  <div style={{ fontWeight: 700 }}>{selected.title}</div>
                  <div style={{ fontSize: 12, color: '#9fb0c8' }}>{selected.year}{selected.month ? `-${String(selected.month).padStart(2,'0')}` : ''}{selected.day ? `-${String(selected.day).padStart(2,'0')}` : ''} {selected.characterName ? `· ${selected.characterName}` : ''}</div>
                  <div style={{ marginTop: 8 }}>{selected.description}</div>
                  <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
                    {!selected.characterId && !selected.locked && <button onClick={() => { onRemoveWorldEvent && onRemoveWorldEvent(selected.id); setSelected(null); }}>삭제</button>}
                    {!selected.characterId && <button onClick={() => { const updatedTitle = prompt('수정된 제목', selected.title); if (updatedTitle !== null) { const updatedDesc = prompt('수정된 설명', selected.description || ''); if (updatedDesc !== null) { onUpdateWorldEvent && onUpdateWorldEvent(selected.id, { title: updatedTitle, description: updatedDesc }); setSelected(null); } } }}>편집</button>}
                    <button onClick={() => setSelected(null)}>닫기</button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

function AddWorldEvent({ onAdd }) {
  const [show, setShow] = useState(false);
  const [title, setTitle] = useState('');
  const [year, setYear] = useState(0);
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('var(--accent-yellow)');

  function submit() {
    if (!title) return alert('제목을 입력하세요');
    onAdd && onAdd({ id: `w_${Date.now()}_${Math.floor(Math.random() * 1000)}`, year: Number(year), title, description, color });
    setTitle(''); setYear(0); setDescription(''); setColor('var(--accent-yellow)'); setShow(false);
  }

  function cancel() {
    setTitle(''); setYear(0); setDescription(''); setColor('var(--accent-yellow)'); setShow(false);
  }

  if (!show) return (
    <div>
      <button aria-label="세계 이벤트 추가" title="세계 이벤트 추가" onClick={() => setShow(true)} style={{ padding: '6px 10px', fontSize: 14 }}>세계 이벤트 추가</button>
    </div>
  );

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <input placeholder="제목" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input type="number" style={{ width: 100 }} value={year} onChange={(e) => setYear(e.target.value)} />
      <textarea placeholder="상세 설명 (선택)" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: 320, minHeight: 100, padding: 8 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} title="이 이벤트 색" />
        <div style={{ width: 28, height: 22, background: color, border: '1px solid rgba(0,0,0,0.08)', borderRadius: 6 }} />
      </div>
      <div>
        <button onClick={submit}>추가</button>
        <button onClick={cancel} style={{ marginLeft: 8 }}>취소</button>
      </div>
    </div>
  );
}
