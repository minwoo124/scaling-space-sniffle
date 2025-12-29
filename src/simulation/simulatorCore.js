import { predictActionMock } from '../services/mockAI';

// stepSimulation now runs one step for ALL active characters
export async function stepSimulation(state, aiProvider = { predictAction: predictActionMock }, context = {}) {
  const characters = state.characters || [];

  // call AI for each character in parallel, passing context (simBaseYear, worldEvents, worldBackground)
  const responses = await Promise.all(
    characters.map((character) => aiProvider.predictAction(character, context).then((res) => ({ character, res })))
  );

  const nextStep = state.step + 1;
  const timestamp = new Date().toISOString();

  const actions = responses.map(({ character, res }) => ({
    step: nextStep,
    characterId: character.id,
    characterName: character.name,
    text: res.text,
    emotion: res.emotion,
    confidence: res.confidence || null,
    timestamp
  }));

  const prevLog = Array.isArray(state.log) ? state.log : [];

  return {
    ...state,
    step: nextStep,
    log: [...prevLog, ...actions]
  };
}
