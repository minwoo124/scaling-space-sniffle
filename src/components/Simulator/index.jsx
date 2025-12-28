import React, { useState, useEffect, useRef } from 'react';
import CharacterEditor from './CharacterEditor';
import Controls from './Controls';
import BehaviorLog from './BehaviorLog';
import SimulatorCanvas from './SimulatorCanvas';
import Settings from './Settings';
import { stepSimulation } from '../../simulation/simulatorCore';
import * as mockAI from '../../services/mockAI';
import { predictActionOpenRouter } from '../../services/llmProvider';

const DEFAULT_CHAR = {
  id: `c_${Date.now()}`,
  name: '알렉스',
  traits: { 친절: 6, 호기심: 7 },
  goals: ['책 읽기'],
  notes: '',
  mbti: 'INTP',
  gender: '',
  sexualOrientation: '',
  narrative: '간단한 서사',
  appearance: '짧은 머리, 안경'
};

export default function Simulator() {
  const [editing, setEditing] = useState(null); // id of character being edited or null for new
  const [characters, setCharacters] = useState(() => {
    try {
      const raw = localStorage.getItem('sim_characters');
      return raw ? JSON.parse(raw) : [DEFAULT_CHAR];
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

  function saveCharacter(c) {
    setCharacters((prev) => {
      const exists = prev.some((p) => p.id === c.id);
      if (exists) return prev.map((p) => (p.id === c.id ? c : p));
      return [...prev, c];
    });
    setEditing(null);
    // select it as active
    setActiveIds((prev) => Array.from(new Set([...prev, c.id])));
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

      const newState = await stepSimulation(state, provider);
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

  const lastAction = state.log[state.log.length - 1];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: 16, padding: 16 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>캐릭터</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setEditing({})}>새 캐릭터</button>
            <button onClick={() => setShowSettings((s) => !s)}>{showSettings ? '설정 닫기' : '설정'}</button>
          </div>
        </div>

        {editing ? (
          <CharacterEditor character={editing} onSave={saveCharacter} onCancel={() => setEditing(null)} />
        ) : (
          <CharactersList characters={characters} onSelect={() => {}} onDelete={deleteCharacter} onEdit={editCharacter} selectedIds={activeIds} toggleSelect={toggleSelect} />
        )}

        {showSettings && <Settings mode={mode} setMode={setMode} apiKey={apiKey} setApiKey={(k) => { setApiKey(k); localStorage.setItem('OPENROUTER_API_KEY', k); }} />}
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>시뮬레이션</h2>
          <Controls running={running} onStart={onStart} onPause={onPause} onStep={onStep} onReset={onReset} />
        </div>

        <div style={{ height: 12 }} />
        <SimulatorCanvas characters={state.characters} lastAction={lastAction} />
        <div style={{ height: 12 }} />
        <BehaviorLog log={state.log} />
      </div>
    </div>
  );
}
