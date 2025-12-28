import React from 'react';

export default function Controls({ running, onStart, onPause, onStep, onReset }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      {!running ? (
        <button onClick={onStart}>시작</button>
      ) : (
        <button onClick={onPause}>일시정지</button>
      )}
      <button onClick={onStep}>한 스텝</button>
      <button onClick={onReset}>리셋</button>
    </div>
  );
}
