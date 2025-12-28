import React, { useState, useEffect, useRef } from 'react';
import CharacterEditor from './CharacterEditor';
import Controls from './Controls';
import BehaviorLog from './BehaviorLog';
import SimulatorCanvas from './SimulatorCanvas';
import Settings from './Settings';
import { stepSimulation } from '../../simulation/simulatorCore';
import * as mockAI from '../../services/mockAI';
import { predictActionOpenRouter } from '../../services/llmProvider';

const DEFAULT_CHARACTER = {
  id: 'c1',
  name: '알렉스',
  traits: { 친절: 6, 호기심: 7 },
  goals: ['책 읽기'],
  notes: ''
};

export default function Simulator() {
  const [character, setCharacter] = useState(DEFAULT_CHARACTER);
  const [state, setState] = useState({ step: 0, characters: [DEFAULT_CHARACTER], log: [] });
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const [busy, setBusy] = useState(false);

  // mode: 'mock' | 'openrouter'
  const [mode, setMode] = useState('mock');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('OPENROUTER_API_KEY') || '');

  useEffect(() => {
    // keep character in state.characters[0]
    setState((s) => ({ ...s, characters: [character] }));
  }, [character]);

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

  function onStart() {
    setRunning(true);
    intervalRef.current = setInterval(() => doStep(), 1000);
  }
  function onPause() {
    setRunning(false);
    clearInterval(intervalRef.current);
  }
  function onStep() {
    doStep();
  }
  function onReset() {
    onPause();
    setState({ step: 0, characters: [character], log: [] });
  }

  const lastAction = state.log[state.log.length - 1];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, padding: 16 }}>
      <div>
        <CharacterEditor character={character} onChange={setCharacter} />
        <div style={{ height: 16 }} />
        <SimulatorCanvas character={character} lastAction={lastAction} />
        <Settings mode={mode} setMode={setMode} apiKey={apiKey} setApiKey={(k) => { setApiKey(k); localStorage.setItem('OPENROUTER_API_KEY', k); }} />
      </div>

      <div>
        <Controls running={running} onStart={onStart} onPause={onPause} onStep={onStep} onReset={onReset} />
        <div style={{ height: 12 }} />
        <BehaviorLog log={state.log} />
      </div>
    </div>
  );
}
