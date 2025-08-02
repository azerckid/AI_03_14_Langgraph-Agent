# 🤖 LangGraph Intelligence Agent

이 프로젝트는 **LangGraph**를 활용하여 구축된 지능형 AI 에이전트 서비스입니다. 사용자의 의도를 파악하고, 필요 시 외부 도구를 호출하며, 사람의 개입(Human-in-the-loop)과 시간 여행(Time Travel) 기능을 지원합니다.

---

## ✨ 핵심 기능 (Key Features)

### 1. 🧠 상태 유지 메모리 (Persistence)
- **SQLite 기반 저장**: `SqliteSaver`를 사용하여 대화의 모든 상태를 `checkpoint.db`에 영구 저장합니다.
- **세션 관리**: `thread_id`를 통해 사용자별/대화별 독립된 컨텍스트를 유지하며, 서버 재시작 후에도 이전 대화를 완벽히 기억합니다.

### 2. 🛡️ 사람 개입 모드 (Human-in-the-loop)
- **Interrupt Before Tools**: 에이전트가 외부 도구(예: 날씨 조회)를 실행하기 직전에 그래프를 일시 정지합니다.
- **사용자 승인 시스템**: 민감한 작업 수행 전 사용자의 명시적인 '승인'을 받아 보안과 신뢰성을 확보합니다.

### 3. ⏳ 시간 여행 및 의도 분석 (Time Travel & Intent Classification)
- **자연어 Undo**: "아까 한 말 취소해줘", "뒤로 가기" 등 사용자의 자연어 의도를 LLM이 분석하여 `Undo` 명령인지를 판단합니다.
- **상태 복구**: `getStateHistory`와 `updateState`를 활용하여 에이전트의 뇌(State) 자체를 이전 체크포인트 시점으로 되돌립니다.

### 4. 🛠️ 도구 호출 (Tool Calling)
- **Extensible Tools**: 날씨 정보를 가져오는 `get_weather` 등 다양한 도구를 LLM이 스스로 판단하여 호출합니다.
- **Cycle Structure**: 도구 호출 결과를 바탕으로 AI가 스스로 답변을 보강하는 순환 구조를 가집니다.

### 5. 📊 시각적 디버깅 (DevTools)
- **LangGraph Studio 지원**: `langgraph.json` 설정을 통해 에이전트의 사고 과정을 다이어그램으로 실시간 모니터링할 수 있습니다.

---

## 🛠️ 기술 스택 (Tech Stack)

- **Frontend/Backend**: React Router v7 (Full-stack Framework), Tailwind CSS, Shadcn UI
- **AI Framework**: LangGraph, LangChain, @langchain/openai
- **Database**: SQLite (for Persistence)
- **Runtime**: Node.js 20+

---

## 🚀 시작하기 (Getting Started)

### 환경 변수 설정
루트 디렉토리에 `.env` 파일을 생성하고 다음 키를 입력합니다:
```env
OPENAI_API_KEY=your_api_key_here
```

### 설치 및 실행
```bash
# 의존성 설치
npm install

# 서비스 실행 (React Router dev server)
npm run dev

# LangGraph Studio(디버깅 도구) 실행
npm run lang:dev
```

---

## 📂 프로젝트 구조

- `app/agent/langgraph.ts`: 에이전트의 노드, 엣지, 도구 정의 및 그래프 컴파일 로직
- `app/routes/api.chat.ts`: 의도 분석(Gatekeeper) 및 랭그래프 실행 API 레이어
- `app/hooks/use-chat.tsx`: 클라이언트 사이드 스트리밍 및 Undo 동기화 로직
- `checkpoint.db`: 대화 상태가 저장되는 SQLite 데이터베이스 (Git 제외)

---

## 📝 커밋 컨벤션 (Korean Description)
이 프로젝트는 Conventional Commits를 따르며, 메시지 설명은 한국어를 사용합니다.

---

*Made with ❤️ using LangGraph & React Router*
