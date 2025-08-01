import { ChatOpenAI } from "@langchain/openai";
import { StateGraph, START, END, MessagesAnnotation } from "@langchain/langgraph";
import { SqliteSaver } from "@langchain/langgraph-checkpoint-sqlite";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { SystemMessage, AIMessage } from "@langchain/core/messages";

// 1. Tool Definition (날씨 정보를 가져오는 샘플 도구)
const getWeather = tool(
    async ({ city }: { city: string }) => {
        // 실제 데이터 대신 예제용 문자열 반환
        return `The weather in ${city} is sunny.`;
    },
    {
        name: "get_weather",
        description: "Gets weather in city",
        schema: z.object({
            city: z.string().describe("The city to get the weather for"),
        }),
    }
);

const tools = [getWeather];
const toolNode = new ToolNode(tools);

// 2. LLM Initialization with Tools
export const llm = new ChatOpenAI({
    model: "gpt-4o-mini",
    temperature: 0,
});

const llmWithTools = llm.bindTools(tools);

// 3. Node Functions
const chatbot = async (state: typeof MessagesAnnotation.State) => {
    // 시스템 프롬프트 설정 (Nico 라는 이름 유지)
    const systemPrompt = new SystemMessage(
        "You are a helpful assistant. If you don't know the answer, just say that you don't know, don't try to make up an answer. Your name is Nico. You are a male assistant."
    );

    // 대화 내역에 시스템 메시지가 없는 경우 추가
    const messages = state.messages;
    const response = await llmWithTools.invoke([systemPrompt, ...messages]);

    // 응답 반환 (LangGraph가 기존 messages에 자동으로 추가함)
    return { messages: [response] };
};

// 4. Routing Logic (deprecated 된 toolsCondition을 대체하는 로직)
const route = (state: typeof MessagesAnnotation.State) => {
    const { messages } = state;
    const lastMessage = messages[messages.length - 1] as AIMessage;

    // AI가 도구 호출(tool_calls)을 요청했는지 확인
    if (lastMessage.tool_calls && lastMessage.tool_calls.length > 0) {
        return "tools";
    }
    // 도구 호출이 없으면 그래프 종료
    return END;
};

// 5. Graph Construction
const workflow = new StateGraph(MessagesAnnotation)
    .addNode("chatbot", chatbot)
    .addNode("tools", toolNode)
    .addEdge(START, "chatbot")
    // 직접 정의한 route 함수를 사용하여 분기 결정
    .addConditionalEdges("chatbot", route)
    // 도구 실행 결과를 가지고 다시 챗봇에게 돌아가 최종 답변 생성
    .addEdge("tools", "chatbot");

// 6. Persistence & Compile
// SqliteSaver를 사용하여 대화의 상태를 SQLite 파일에 영구 저장합니다.
const checkpointer = SqliteSaver.fromConnString("checkpoint.db");

export const graph = workflow.compile({
    checkpointer,
    interruptBefore: ["tools"] // 도구 실행 전에 일시 정지 (사용자 승인 대기)
});



