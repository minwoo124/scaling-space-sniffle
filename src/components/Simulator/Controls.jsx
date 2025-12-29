import React, { useEffect } from 'react';

export default function Controls({ onStep, onReset }) {
  useEffect(() => {
    function handler(e) {
      // Space or ArrowRight advances
      if (e.code === 'Space' || e.code === 'ArrowRight') {
        e.preventDefault();
        onStep && onStep();
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onStep]);

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <button onClick={onStep}>다음</button>
      <button onClick={onReset}>리셋</button>
    </div>
  );
}
