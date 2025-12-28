// Mock AI provider used for fast local simulation during development
export async function predictActionMock(character) {
  const actions = [
    '책을 찾기 위해 도서관으로 향한다.',
    '동료와 짧게 대화를 나눈다.',
    '휴식을 취하며 주변을 관찰한다.',
    '문제를 해결하기 위해 계획을 세운다.',
    '주변 사람들을 돕는다.'
  ];
  const emotions = ['neutral', 'happy', 'sad', 'angry', 'curious'];

  // pseudo-random deterministic-ish selection
  const seed = (character.name || 'a').length + (character.goals?.join(',').length || 0) + (character.mbti?.length || 0);
  const idx = Math.floor(Math.abs(Math.sin(seed + Date.now())) * actions.length) % actions.length;
  // favor curiosity for high 호기심 trait
  let emotion = emotions[Math.floor(Math.random() * emotions.length)];
  if ((character.traits?.호기심 || 0) >= 7 && Math.random() < 0.6) emotion = 'curious';

  // Simulate network delay
  await new Promise((res) => setTimeout(res, 400 + Math.random() * 600));

  return {
    text: actions[idx],
    emotion,
    confidence: +(0.6 + Math.random() * 0.4).toFixed(2)
  };
}
