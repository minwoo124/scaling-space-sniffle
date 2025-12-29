import React, { useState, useEffect, useRef } from 'react';
import CharacterEditor from './CharacterEditor';
import CharactersList from './CharactersList';
import Controls from './Controls';
import BehaviorLog from './BehaviorLog';
import Timeline from './Timeline';
import Settings from './Settings';
import WorldBackgroundEditor from './WorldBackgroundEditor';
import RelationshipsPanel from './RelationshipsPanel';
import { stepSimulation } from '../../simulation/simulatorCore';
import * as mockAI from '../../services/mockAI';
import { predictActionOpenRouter } from '../../services/llmProvider';

const PALETTE = ['#FFD6E0','#C6F0E0','#E7D6FF','#FFF0C2','#D6E8FF','#EDE6FF'];

const DEFAULT_CHAR = {
  id: `c_${Date.now()}`,
  name: '알렉스',
  age: 25,
  birthYear: null,
  birthMonth: null,
  birthDay: null,
  traits: { 친절: 6, 호기심: 7 },
  mbti: 'INTP',
  gender: '', // 'female' | 'male' | 'non-binary' | 'other'
  sexualOrientation: '', // 'bisexual' | 'gay' | 'pansexual' | 'asexual' | 'other'
  relationships: [],
  color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
  // appearance broken down into parts
  appearance: {
    eyes: '',
    eyebrows: '',
    hair: '짧은 머리',
    skin: '',
    clothes: '',
    other: '안경'
  },
  // timeline: array of { id, year, month?, day?, title, description }
  timeline: [{ id: `t_${Date.now()}`, year: 0, month: null, day: null, title: '초기 서사', description: '간단한 서사' }]
};

export default function Simulator() {
  console.log('[Render] Simulator');
  const [editing, setEditing] = useState(null); // id of character being edited or null for new

  function normalizeCharacter(c) {
    const char = { ...c };
    char.id = char.id || `c_${Date.now()}`;
    char.age = typeof char.age === 'number' ? char.age : (char.age ? Number(char.age) : null);

    // appearance normalization
    if (!char.appearance) char.appearance = {};
    if (typeof char.appearance === 'string') {
      char.appearance = { eyes: '', eyebrows: '', hair: char.appearance, skin: '', clothes: '', other: '' };
      char.appearance.other = char.appearance.other || char.appearance;
    }
    char.appearance = {
      eyes: char.appearance.eyes || '',
      eyebrows: char.appearance.eyebrows || '',
      hair: char.appearance.hair || '',
      skin: char.appearance.skin || '',
      clothes: char.appearance.clothes || '',
      other: char.appearance.other || ''
    };

    // color
    if (!char.color) {
      char.color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    }

      // timeline normalization: convert legacy ISO date entries to year-based events (default year 0)
    if (Array.isArray(char.timeline)) {
      char.timeline = char.timeline.map((t) => {
        if (typeof t.year === 'number') return t;
        // legacy: if t.date exists, convert to year 0 event
        if (t.date) return { id: t.id || `t_${Date.now()}`, year: 0, month: null, day: null, title: t.title || '', description: t.description || '' };
        return { id: t.id || `t_${Date.now()}`, year: Number(t.year) || 0, month: t.month || null, day: t.day || null, title: t.title || '', description: t.description || '' };
      });
    } else if (char.narrative) {
      char.timeline = [{ id: `t_${Date.now()}`, year: 0, month: null, day: null, title: '서사', description: char.narrative }];
    } else {
      char.timeline = char.timeline || [];
    }

    // birth normalization
    char.birthYear = typeof char.birthYear === 'number' ? char.birthYear : (char.birthYear ? Number(char.birthYear) : null);
    char.birthMonth = char.birthMonth || null;
    char.birthDay = char.birthDay || null;

    // remove deprecated fields
    delete char.goals;
    delete char.notes;
    delete char.narrative;

    return char;
  }

  const [characters, setCharacters] = useState(() => {
    try {
      const raw = localStorage.getItem('sim_characters');
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed ? parsed.map(normalizeCharacter) : [DEFAULT_CHAR];
    } catch (e) {
      return [DEFAULT_CHAR];
    }
  });

  const [activeIds, setActiveIds] = useState(() => characters.map((c) => c.id));

  const [state, setState] = useState({ step: 0, characters: characters.filter((c) => activeIds.includes(c.id)), log: [] });
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('mock');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('OPENROUTER_API_KEY') || '');
  const [showSettings, setShowSettings] = useState(false);


  const [simBaseYear, setSimBaseYear] = useState(() => {
    try { const v = localStorage.getItem('sim_base_year'); return v !== null ? Number(v) : 0; } catch(e) { return 0; }
  });

  const [worldEvents, setWorldEvents] = useState(() => {
    try { const raw = localStorage.getItem('sim_world_events'); return raw ? JSON.parse(raw) : []; } catch(e) { return []; }
  });

  const [relationships, setRelationships] = useState(() => {
    try { const raw = localStorage.getItem('sim_relationships'); return raw ? JSON.parse(raw) : []; } catch(e) { return []; }
  });

  const [worldBackground, setWorldBackground] = useState(() => {
    try { const raw = localStorage.getItem('sim_world_background'); return raw || ''; } catch (e) { return ''; }
  });

  const [showWorldBackground, setShowWorldBackground] = useState(false);



  useEffect(() => {
    try { localStorage.setItem('sim_world_events', JSON.stringify(worldEvents)); } catch (e) {}
  }, [worldEvents]);

  useEffect(() => {
    try { localStorage.setItem('sim_relationships', JSON.stringify(relationships)); } catch (e) {}
  }, [relationships]);

  useEffect(() => {
    try { localStorage.setItem('sim_base_year', String(simBaseYear)); } catch (e) {}
  }, [simBaseYear]);

  useEffect(() => {
    try { localStorage.setItem('sim_world_background', worldBackground); } catch (e) {}
  }, [worldBackground]);

  useEffect(() => {
    // persist characters list
    try { localStorage.setItem('sim_characters', JSON.stringify(characters)); } catch(e){}
    // ensure activeIds contains valid ids
    setActiveIds((prev) => prev.filter((id) => characters.some((c) => c.id === id)));
  }, [characters]);

  useEffect(() => {
    // update simulation state when characters or activeIds change
    const active = characters.filter((c) => activeIds.includes(c.id));
    setState((s) => ({ ...s, characters: active }));
  }, [characters, activeIds]);

  useEffect(() => {
    // when simBaseYear changes, update derived ages for characters
    setCharacters((prev) => prev.map((c) => ({ ...c, age: typeof c.birthYear === 'number' ? simBaseYear - c.birthYear : c.age })));
  }, [simBaseYear]);

  function saveCharacter(c) {
    // compute age from birthYear relative to simBaseYear if available
    const updated = { ...c };
    if (typeof updated.birthYear === 'number') {
      updated.age = simBaseYear - updated.birthYear;
    }

    // normalize to ensure arrays/fields exist and are well-typed
    let normalized;
    try {
      normalized = normalizeCharacter(updated);
    } catch (e) {
      console.error('[Simulator] normalizeCharacter failed', e, updated);
      alert(`캐릭터 정규화 중 오류: ${e.message}`);
      return;
    }

    console.log('[Simulator] saveCharacter normalized:', normalized);

    setCharacters((prev) => {
      const exists = prev.some((p) => p.id === normalized.id);
      if (exists) return prev.map((p) => (p.id === normalized.id ? { ...p, ...normalized } : p));
      return [...prev, normalized];
    });
    setEditing(null);
    // select it as active
    setActiveIds((prev) => Array.from(new Set([...prev, normalized.id])));
  }

  function deleteCharacter(id) {
    setCharacters((prev) => prev.filter((p) => p.id !== id));
    setActiveIds((prev) => prev.filter((a) => a !== id));
  }

  function editCharacter(id) {
    const c = characters.find((x) => x.id === id);
    setEditing(c || null);
  }

  function toggleSelect(id) {
    setActiveIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function doStep() {
    if (busy) return;
    setBusy(true);

    try {
      let provider = { predictAction: mockAI.predictActionMock };
      if (mode === 'openrouter') {
        if (!apiKey) throw new Error('OpenRouter API key is required for this mode.');
        provider = { predictAction: (c) => predictActionOpenRouter(c, apiKey) };
      }

      const context = { simBaseYear, worldEvents, worldBackground };
      const newState = await stepSimulation(state, provider, context);
      setState(newState);
    } catch (e) {
      alert(`시뮬레이션 오류: ${e.message}`);
      console.error(e);
      onPause();
    } finally {
      setBusy(false);
    }
  }

  function onStart() { setRunning(true); intervalRef.current = setInterval(() => doStep(), 1000); }
  function onPause() { setRunning(false); clearInterval(intervalRef.current); }
  function onStep() { doStep(); }
  function onReset() { onPause(); setState({ step: 0, characters: characters.filter((c) => activeIds.includes(c.id)), log: [] }); }





  const lastAction = (state.log && state.log.length) ? state.log[state.log.length - 1] : null;

  function addWorldEvent(e) { setWorldEvents((p) => [...p, e]); }
  function updateWorldEvent(id, updates) { setWorldEvents((p) => p.map((w) => (w.id === id ? { ...w, ...updates } : w))); }
  function removeWorldEvent(id) { 
    const ev = worldEvents.find((w) => w.id === id);
    if (ev && ev.locked) { alert('저장된 세계 이벤트는 삭제할 수 없습니다'); return; }
    setWorldEvents((p) => p.filter((w) => w.id !== id)); 
  }

  // relationships (global)
  function addRelationship(r) {
    const id = `rel_${Date.now()}_${Math.floor(Math.random()*1000)}`;
    const source = characters.find(c => c.id === r.sourceId);
    const target = characters.find(c => c.id === r.targetId);
    const item = { id, ...r, sourceName: source?.name, targetName: target?.name, color: source?.color || '#fff' };
    setRelationships(p => [...p, item]);
  }
  function removeRelationship(id) { setRelationships(p => p.filter(r => r.id !== id)); }
  function updateRelationship(id, updates) { setRelationships(p => p.map(r => r.id === id ? { ...r, ...updates } : r)); }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 16, padding: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>캐릭터</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setEditing({})}>새 캐릭터</button>
            <button onClick={() => setShowWorldBackground((s) => !s)}>{showWorldBackground ? '세계관 닫기' : '세계관'}</button>
            <button onClick={() => setShowSettings((s) => !s)}>{showSettings ? '설정 닫기' : '설정'}</button>
          </div>
        </div>

        {editing ? (
          <CharacterEditor character={editing} onSave={saveCharacter} onCancel={() => setEditing(null)} />
        ) : (
          <CharactersList characters={characters} onSelect={() => {}} onDelete={deleteCharacter} onEdit={editCharacter} selectedIds={activeIds} toggleSelect={toggleSelect} simBaseYear={simBaseYear} />
        )}

        {showWorldBackground && <WorldBackgroundEditor value={worldBackground} onSave={(v) => { setWorldBackground(v); setShowWorldBackground(false); }} onClose={() => setShowWorldBackground(false)} />}
        {showSettings && <Settings mode={mode} setMode={setMode} apiKey={apiKey} setApiKey={(k) => { setApiKey(k); localStorage.setItem('OPENROUTER_API_KEY', k); }} />}
        <div style={{ height: 8 }} />
        <RelationshipsPanel characters={characters} relationships={relationships} onAdd={addRelationship} onUpdate={updateRelationship} onRemove={removeRelationship} />
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>시뮬레이션</h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Controls onStep={onStep} onReset={onReset} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <label style={{ fontSize: 12, color: '#666' }}>기준년</label>
              <input type="number" value={simBaseYear} onChange={(e) => setSimBaseYear(Number(e.target.value))} style={{ width: 100 }} />
            </div>          </div>
        </div>

        <div style={{ height: 12 }} />
        <Timeline characters={characters} worldEvents={worldEvents} onAddWorldEvent={addWorldEvent} onUpdateWorldEvent={updateWorldEvent} onRemoveWorldEvent={removeWorldEvent} />
        <div style={{ height: 12 }} />
        <BehaviorLog log={state.log} characters={characters} worldEvents={worldEvents} worldBackground={worldBackground} />
      </div>
    </div>
  );
}
