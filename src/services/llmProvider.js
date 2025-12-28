// Skeleton LLM provider for OpenRouter (DeepSeek). Use environment variable OPENROUTER_API_KEY or pass the key from the UI.
// This is a minimal example; in production add error handling, retry, caching, and signature verification.

const OPENROUTER_URL = 'https://api.openrouter.ai/v1';

export async function predictActionOpenRouter(character, apiKey, model = 'deepseek') {
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not provided');

  const prompt = `당신은 캐릭터의 행동 예측 AI입니다. 캐릭터 정보: ${JSON.stringify(
    character
  )} 응답 형식(JSON): { "text": "...", "emotion": "..." }`;

  const res = await fetch(`${OPENROUTER_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenRouter error: ${res.status} ${errText}`);
  }

  const data = await res.json();
  // Note: adapt parsing to the actual OpenRouter response format
  const text = data?.choices?.[0]?.message?.content ?? '';
  try {
    const parsed = JSON.parse(text);
    // basic validation
    if (!parsed.text) parsed.text = text;
    if (!['neutral', 'happy', 'sad', 'angry', 'curious'].includes(parsed.emotion)) parsed.emotion = 'neutral';
    return parsed;
  } catch (e) {
    // fallback: return text as free text with neutral emotion
    return { text, emotion: 'neutral' };
  }
}
