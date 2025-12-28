import { predictActionMock } from '../services/mockAI';

export async function stepSimulation(state, aiProvider = { predictAction: predictActionMock }) {
  const character = state.characters[0]; // MVP: single character
  const aiResponse = await aiProvider.predictAction(character);

  const action = {
    step: state.step + 1,
    text: aiResponse.text,
    emotion: aiResponse.emotion,
    confidence: aiResponse.confidence || null,
    timestamp: new Date().toISOString()
  };

  return {
    ...state,
    step: state.step + 1,
    log: [...state.log, action]
  };
}
