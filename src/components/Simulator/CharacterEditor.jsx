import React, { useState, useEffect } from 'react';

function makeEvent(overrides = {}) {
  return { id: `t_${Date.now()}_${Math.floor(Math.random() * 1000)}`, year: overrides.year || 0, month: overrides.month || null, day: overrides.day || null, title: overrides.title || '', description: overrides.description || '' };
}

export default function CharacterEditor({ character: initial = {}, onSave, onCancel }) {
  const [local, setLocal] = useState(() => ({
    id: initial.id || `c_${Date.now()}`,
    name: initial.name || '',
    age: initial.age || null,
    birthYear: typeof initial.birthYear === 'number' ? initial.birthYear : (initial.birthYear || null),
    birthMonth: initial.birthMonth || null,
    birthDay: initial.birthDay || null,
    traits: initial.traits || {},
    mbti: initial.mbti || '',
    gender: initial.gender || '',
    sexualOrientation: initial.sexualOrientation || '',
    locked: !!initial.locked,
    color: initial.color || '#FFD6E0',
    appearance: {
      eyes: (initial.appearance && initial.appearance.eyes) || '',
      eyebrows: (initial.appearance && initial.appearance.eyebrows) || '',
      hair: (initial.appearance && initial.appearance.hair) || '',
      skin: (initial.appearance && initial.appearance.skin) || '',
      clothes: (initial.appearance && initial.appearance.clothes) || '',
      other: (initial.appearance && initial.appearance.other) || ''
    },
    timeline: Array.isArray(initial.timeline) ? initial.timeline : (initial.narrative ? [makeEvent({ description: initial.narrative, title: '서사' })] : []),
    relationships: Array.isArray(initial.relationships) ? initial.relationships : []
  }));

  useEffect(() => {
    setLocal({
      id: initial.id || `c_${Date.now()}`,
      name: initial.name || '',
      age: initial.age || null,
      birthYear: typeof initial.birthYear === 'number' ? initial.birthYear : (initial.birthYear || null),
      birthMonth: initial.birthMonth || null,
      birthDay: initial.birthDay || null,
      traits: initial.traits || {},
      mbti: initial.mbti || '',
      gender: initial.gender || '',
      sexualOrientation: initial.sexualOrientation || '',
      appearance: {
        eyes: (initial.appearance && initial.appearance.eyes) || '',
        eyebrows: (initial.appearance && initial.appearance.eyebrows) || '',
        hair: (initial.appearance && initial.appearance.hair) || '',
        skin: (initial.appearance && initial.appearance.skin) || '',
        clothes: (initial.appearance && initial.appearance.clothes) || '',
        other: (initial.appearance && initial.appearance.other) || ''
      },
      timeline: Array.isArray(initial.timeline) ? initial.timeline : (initial.narrative ? [makeEvent({ description: initial.narrative, title: '서사' })] : []),
      relationships: Array.isArray(initial.relationships) ? initial.relationships : [],
      color: initial.color || '#FFD6E0'
    });
  }, [initial]);

  function update(field, value) {
    setLocal((s) => ({ ...s, [field]: value }));
  }

  function updateAppearance(field, value) {
    setLocal((s) => ({ ...s, appearance: { ...s.appearance, [field]: value } }));
  }

  function addEvent() {
    setLocal((s) => ({ ...s, timeline: [...s.timeline, makeEvent()] }));
  }

  function updateEvent(id, updates) {
    setLocal((s) => ({ ...s, timeline: s.timeline.map((t) => (t.id === id ? { ...t, ...updates } : t)) }));
  }

  function removeEvent(id) {
    setLocal((s) => ({ ...s, timeline: s.timeline.filter((t) => t.id !== id) }));
  }

  function addRelationship() {
    setLocal((s) => ({ ...s, relationships: [...s.relationships, { id: `r_${Date.now()}`, name: '', phrase: '', description: '' }] }));
  }

  function updateRelationship(id, updates) {
    setLocal((s) => ({ ...s, relationships: s.relationships.map((r) => (r.id === id ? { ...r, ...updates } : r)) }));
  }

  function removeRelationship(id) {
    setLocal((s) => ({ ...s, relationships: s.relationships.filter((r) => r.id !== id) }));
  }

  function save() {
    // ensure numeric fields are numbers or null
    const out = {
      ...local,
      age: local.age ? Number(local.age) : null,
      birthYear: local.birthYear !== null && local.birthYear !== '' ? Number(local.birthYear) : null,
      birthMonth: local.birthMonth || null,
      birthDay: local.birthDay || null,
      relationships: local.relationships || [],
      locked: local.locked || false
    };
    console.log('[CharacterEditor] Saving', out);
    try {
      onSave && onSave(out);
    } catch (e) {
      console.error('[CharacterEditor] onSave error', e);
      alert(`저장 중 오류가 발생했습니다: ${e.message}`);
    }
  }

  return (
    <div className="panel">
      <h3>캐릭터 편집</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div>
          <label>이름: </label>
          <input style={{ width: '100%', padding: 8 }} value={local.name} onChange={(e) => update('name', e.target.value)} />
        </div>
        <div>
          <label>나이: </label>
          <input type="number" min="0" style={{ width: '100%', padding: 8 }} value={local.age || ''} onChange={(e) => update('age', e.target.value)} />
        </div>
        <div>
          <label>색상: </label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input type="color" value={local.color || '#FFD6E0'} onChange={(e) => update('color', e.target.value)} />
            <div style={{ width: 32, height: 20, borderRadius: 4, background: local.color || '#FFD6E0', border: '1px solid rgba(0,0,0,0.1)' }} />
          </div>
        </div>
        <div>
          <label>출생 (년): </label>
          <input type="number" value={local.birthYear || ''} onChange={(e) => update('birthYear', e.target.value ? Number(e.target.value) : null)} placeholder="예: -5" />
        </div>
        <div>
          <label>출생 (월/일): </label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input type="number" min="1" max="12" style={{ width: 70 }} value={local.birthMonth || ''} onChange={(e) => update('birthMonth', e.target.value ? Number(e.target.value) : null)} placeholder="월" />
            <input type="number" min="1" max="31" style={{ width: 70 }} value={local.birthDay || ''} onChange={(e) => update('birthDay', e.target.value ? Number(e.target.value) : null)} placeholder="일" />
          </div>
        </div>
        <div>
          <label>MBTI: </label>
          <input style={{ width: '100%', padding: 8 }} value={local.mbti} onChange={(e) => update('mbti', e.target.value)} placeholder="예: INTP" />
        </div>
        <div>
          <label>성별: </label>
          <select style={{ width: '100%', padding: 8 }} value={local.gender} onChange={(e) => update('gender', e.target.value)}>
            <option value="">선택 안 함</option>
            <option value="female">여성</option>
            <option value="male">남성</option>
            <option value="non-binary">논바이너리</option>
            <option value="other">기타</option>
          </select>
        </div>
        <div>
          <label>성적 지향: </label>
          <select style={{ width: '100%', padding: 8 }} value={local.sexualOrientation} onChange={(e) => update('sexualOrientation', e.target.value)}>
            <option value="">선택 안 함</option>
            <option value="bisexual">양성애자</option>
            <option value="gay">동성애자</option>
            <option value="pansexual">범성애자</option>
            <option value="asexual">무성애자</option>
            <option value="other">기타</option>
          </select>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <h4>외관</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label>눈: </label>
              <input style={{ width: '100%', padding: 8 }} value={local.appearance.eyes} onChange={(e) => updateAppearance('eyes', e.target.value)} />
            </div>
            <div>
              <label>눈썹: </label>
              <input style={{ width: '100%', padding: 8 }} value={local.appearance.eyebrows} onChange={(e) => updateAppearance('eyebrows', e.target.value)} />
            </div>
            <div>
              <label>머리: </label>
              <input style={{ width: '100%', padding: 8 }} value={local.appearance.hair} onChange={(e) => updateAppearance('hair', e.target.value)} />
            </div>
            <div>
              <label>피부: </label>
              <input style={{ width: '100%', padding: 8 }} value={local.appearance.skin} onChange={(e) => updateAppearance('skin', e.target.value)} />
            </div>
            <div>
              <label>옷차림: </label>
              <input style={{ width: '100%', padding: 8 }} value={local.appearance.clothes} onChange={(e) => updateAppearance('clothes', e.target.value)} />
            </div>
            <div>
              <label>기타: </label>
              <input style={{ width: '100%', padding: 8 }} value={local.appearance.other} onChange={(e) => updateAppearance('other', e.target.value)} />
            </div>
          </div>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <h4>서사 타임라인</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {local.timeline.length === 0 && <div style={{ color: '#666' }}>서사가 없습니다. + 버튼으로 사건을 추가하세요.</div>}
            {local.timeline.map((t) => (
              <div key={t.id} className="panel">
                        <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <label style={{ fontSize: 12 }}>연도</label>
                    <input type="number" style={{ width: 100 }} value={typeof t.year === 'number' ? t.year : 0} onChange={(e) => updateEvent(t.id, { year: Number(e.target.value) })} />
                    <input type="number" style={{ width: 60 }} placeholder="월" value={t.month || ''} onChange={(e) => updateEvent(t.id, { month: e.target.value ? Number(e.target.value) : null })} />
                    <input type="number" style={{ width: 60 }} placeholder="일" value={t.day || ''} onChange={(e) => updateEvent(t.id, { day: e.target.value ? Number(e.target.value) : null })} />
                  </div>

                  <input placeholder="제목" value={t.title} onChange={(e) => updateEvent(t.id, { title: e.target.value })} style={{ width: '100%', padding: 8 }} />
                  <button onClick={() => local.locked ? alert('저장된 캐릭터의 사건은 삭제할 수 없습니다') : removeEvent(t.id)}>삭제</button>
                </div>
                <div style={{ marginTop: 8 }}>
                  <textarea placeholder="설명" value={t.description} onChange={(e) => updateEvent(t.id, { description: e.target.value })} style={{ width: '100%', minHeight: 120, padding: 8 }} />
                </div>
              </div>
            ))}
            <div>
              <button onClick={addEvent}>+ 사건 추가</button>
            </div>
          </div>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <h4>관계</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {local.relationships.length === 0 && <div style={{ color: '#666' }}>관계가 없습니다. + 버튼으로 관계를 추가하세요.</div>}
            {local.relationships.map((r) => (
              <div key={r.id} className="panel">
                <div style={{ display: 'flex', gap: 8 }}>
                  <input placeholder="관계 이름(캐치프레이즈)" value={r.name} onChange={(e) => updateRelationship(r.id, { name: e.target.value })} style={{ width: '40%' }} />
                  <input placeholder="간단 설명" value={r.phrase} onChange={(e) => updateRelationship(r.id, { phrase: e.target.value })} style={{ width: '40%' }} />
                  <button onClick={() => local.locked ? alert('저장된 캐릭터의 관계는 삭제할 수 없습니다') : removeRelationship(r.id)}>삭제</button>
                </div>
                <div style={{ marginTop: 8 }}>
                  <textarea placeholder="자세한 설명" value={r.description} onChange={(e) => updateRelationship(r.id, { description: e.target.value })} style={{ width: '100%', minHeight: 100, padding: 8 }} />
                </div>
                <div style={{ marginTop: 8 }}>
                  <small style={{ color: '#666' }}>{local.locked ? '이 캐릭터는 저장되어 있어 관계를 삭제할 수 없습니다.' : ''}</small>
                </div>
              </div>
            ))}
            <div>
              <button onClick={addRelationship} disabled={local.locked}>+ 관계 추가</button>
            </div>
          </div>
        </div>

      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button onClick={save}>저장</button>
        {onCancel && <button onClick={onCancel}>취소</button>}
      </div>
    </div>
  );
}
