import React, { useState } from 'react';
import { analyzePsychologyMock } from '../../services/mockAI';

export default function BehaviorLog({ log = [], characters = [], worldEvents = [], worldBackground = '' }) {
  console.log('[Render] BehaviorLog', (log || []).length);
  const [analysis, setAnalysis] = useState({});
  const [loading, setLoading] = useState({});

  function findCharacter(id) {
    return characters.find((c) => c.id === id) || null;
  }

  async function analyze(idx, entry) {
    setLoading((l) => ({ ...l, [idx]: true }));
    const character = findCharacter(entry.characterId) || { traits: {}, timeline: [], relationships: [] };
    try {
      const res = await analyzePsychologyMock(character, entry, { worldBackground, worldEvents });
      setAnalysis((s) => ({ ...s, [idx]: res }));
    } catch (e) {
      setAnalysis((s) => ({ ...s, [idx]: `Error: ${e.message}` }));
    } finally {
      setLoading((l) => ({ ...l, [idx]: false }));
    }
  }

  return (
    <div style={{ maxHeight: 400, overflow: 'auto', textAlign: 'left' }}>
      <h3>행동 로그</h3>
      <ul>
        {log.map((a, i) => {
          const who = a.characterName || a.characterId || '누군가';
          const emotionMap = { neutral: '중립', happy: '행복', sad: '슬픔', angry: '분노', curious: '호기심' };
          const emoLabel = emotionMap[a.emotion] || a.emotion || '중립';
          return (
            <li key={i} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <strong>#{a.step}</strong> <em style={{ color: '#2b6cb0' }}>{who}</em> {a.text} <span style={{ fontWeight: 700, marginLeft: 8 }}>[{emoLabel}]</span>
                  <div style={{ fontSize: 11, color: '#666' }}>{a.timestamp}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <button onClick={() => analyze(i, a)} disabled={loading[i]}>{loading[i] ? '분석중...' : '심리 분석'}</button>
                  {analysis[i] && <button onClick={() => { alert(analysis[i]); }}>결과 열기</button>}
                </div>
              </div>
              {analysis[i] && (
                <div className="panel" style={{ marginTop: 8, padding: 8 }}>{analysis[i]}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
