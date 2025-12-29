// Mock AI provider used for fast local simulation during development
export async function predictActionMock(character, context = {}) {
  const actions = [
    '책을 찾기 위해 도서관으로 향한다.',
    '동료와 짧게 대화를 나눈다.',
    '휴식을 취하며 주변을 관찰한다.',
    '문제를 해결하기 위해 계획을 세운다.',
    '주변 사람들을 돕는다.'
  ];
  const emotions = ['neutral', 'happy', 'sad', 'angry', 'curious'];

  // Build a simple context-aware seed
  const timelineLen = (character.timeline || []).length;
  const relLen = (character.relationships || []).length;
  const seed = (character.name || 'a').length + timelineLen + relLen + (character.mbti?.length || 0) + (context.worldBackground ? context.worldBackground.length : 0);
  const idx = Math.floor(Math.abs(Math.sin(seed + Date.now())) * actions.length) % actions.length;

  // infer probable emotion partly from traits and timeline
  let emotion = emotions[Math.floor(Math.random() * emotions.length)];
  if ((character.traits?.호기심 || 0) >= 7 && Math.random() < 0.6) emotion = 'curious';
  if ((character.traits?.친절 || 0) >= 7 && Math.random() < 0.2) emotion = 'happy';

  // derive 'where' and 'why' from world events and timeline
  const worldEvents = context.worldEvents || [];
  const where = worldEvents.length ? worldEvents[Math.floor(Math.random() * worldEvents.length)].title : null;
  const why = timelineLen ? (character.timeline[Math.floor(Math.random() * timelineLen)].title || null) : null;

  // Simulate network delay
  await new Promise((res) => setTimeout(res, 300 + Math.random() * 500));

  // Build a natural-sounding sentence that includes where/why if available
  let text = actions[idx];
  if (where && why) {
    text = `${where}에서 ${why} 때문에 ${actions[idx].replace(/^\s*/, '').replace(/^./, (c) => c.toLowerCase())}`;
  } else if (where) {
    text = `${where}에서 ${actions[idx]}`;
  } else if (why) {
    text = `${actions[idx]} 이유는 ${why}`;
  }

  return {
    text,
    emotion,
    confidence: +(0.6 + Math.random() * 0.4).toFixed(2)
  };
}

export async function analyzePsychologyMock(character, action, context = {}) {
  // Simple mock analysis using traits, last action, timeline and relationships
  await new Promise((res) => setTimeout(res, 300 + Math.random() * 400));
  const parts = [];
  parts.push(`이 행동은 '${action.text}'로 표현됩니다.`);
  if (character.traits) {
    const highTraits = Object.entries(character.traits).filter(([,v]) => v >= 7).map(([k]) => k);
    if (highTraits.length) parts.push(`높은 성향: ${highTraits.join(', ')}. 이는 행동의 동기와 연결될 수 있습니다.`);
  }
  if (character.timeline && character.timeline.length) parts.push(`타임라인 상 최근 사건: ${character.timeline[character.timeline.length-1].title || '무'}. 이것이 현재 맥락을 형성합니다.`);
  if (character.relationships && character.relationships.length) parts.push(`주요 관계: ${character.relationships.map(r => r.name).join(', ')}.`);
  if (context.worldBackground) parts.push(`세계관 배경: ${context.worldBackground.substring(0,100)}...`);
  return parts.join(' ');
}
