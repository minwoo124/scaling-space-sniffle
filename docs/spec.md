# Simulator Spec

## 개요
이 문서에는 캐릭터-LLM 행동 예측 시뮬레이터의 핵심 스펙과 LLM 프롬프트/응답 사양이 정의되어 있습니다.

## 데이터 모델
- Character
  - id: string
  - name: string
  - traits: Record<string, number> (예: {친절: 7, 호기심: 5})
  - goals: string[]
  - notes: string
  - mbti?: string (예: "INTJ")
  - gender?: string (예: "female", "male", "non-binary", "other")
  - sexualOrientation?: string (예: "heterosexual", "gay", "bisexual", "pansexual", "other")
  - narrative?: string (캐릭터의 서사/백스토리)
  - appearance?: string (외관/스타일 설명)

- Action (LLM 출력 예상)
  - text: string (자유 텍스트 행위 설명)
  - emotion: string (예: neutral, happy, sad, angry, curious)
  - confidence?: number (선택 사항, 0-1)

- SimulationState
  - step: number
  - characters: Character[]
  - log: Action[] (각 스텝별 기록)

## LLM 프롬프트 템플릿 (OpenRouter DeepSeek 사용 예시)
Use the following pattern when requesting an action prediction for a character. Keep the output short and add `emotion` as a label.

Prompt (한국어):
"""
당신은 캐릭터의 의사결정 예측 AI입니다.
캐릭터 정보: {{character}}
현재 목표: {{goals}}
상태: {{state_summary}}
이 캐릭터가 다음에 할 행동을 짧은 문장으로 한 문단으로 설명하고, 감정(emotion)을 한 단어로 표기하세요. 가능한 감정: neutral, happy, sad, angry, curious.
응답 형식(JSON): { "text": "...", "emotion": "..." }
"""

> 예시 응답:
> { "text": "책을 찾기 위해 도서관으로 간다.", "emotion": "curious" }

## 응답 검증
- JSON 파싱에 실패하면 재시도
- emotion 값이 지정된 목록에 없으면 `neutral`로 강제

## OpenRouter (DeepSeek) 연동
- API 키는 UI의 설정(Settings)에서 붙여넣어 저장하거나 환경변수 `REACT_APP_OPENROUTER_API_KEY`/`OPENROUTER_API_KEY`로 설정하세요.
- 기본 모델 이름은 `deepseek`로 설정되어 있으나 필요시 변경할 수 있습니다.
- 네트워크 오류나 비정상 응답 시 예외를 발생시키고 시뮬레이터는 이를 캡처하여 중단합니다.

## 비고
- 개발 단계에서는 `mockAI`를 사용하여 빠른 시뮬레이션을 수행합니다.
- 실제 LLM 사용 시 비용/요금 최적화를 위해 캐싱, 배치 호출 전략을 적용하세요.
