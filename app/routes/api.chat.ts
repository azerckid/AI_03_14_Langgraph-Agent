import type { ActionFunctionArgs } from "react-router";
import { z } from "zod";
import { graph, llm } from "~/agent/langgraph";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";

export async function action({ request }: ActionFunctionArgs) {
    if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405 });
    }

    let inputMessages = [];
    try {
        const json = await request.json();

        // Convert input JSON messages to LangChain Message objects
        inputMessages = json.messages.map((msg: any) => {
            if (msg.role === "user") {
                return new HumanMessage(msg.content);
            } else if (msg.role === "assistant") {
                return new AIMessage(msg.content);
            } else if (msg.role === "system") {
                return new SystemMessage(msg.content);
            }
            return new HumanMessage(JSON.stringify(msg));
        });
    } catch (error) {
        console.error("API Error parsing JSON:", error);
        return new Response("Invalid JSON body", { status: 400 });
    }

    // Use Server-Sent Events (SSE) for streaming response
    const stream = new ReadableStream({
        async start(controller) {
            const encoder = new TextEncoder();

            try {
                // thread_id를 전달하여 서버 측 메모리 기능을 활성화합니다.
                const config = {
                    version: "v2" as const,
                    configurable: { thread_id: "1" }, // 테스트를 위해 우선 고정된 thread_id 사용
                    recursionLimit: 50
                };

                const lastMessage = inputMessages[inputMessages.length - 1];

                // 9. LLM Intent Classification (의도 분석기)
                // 사용자의 메시지가 '되돌리기(Undo)' 의도인지 LLM을 통해 판단합니다.
                const intentClassifier = llm.withStructuredOutput(
                    z.object({
                        intent: z.enum(["undo", "chat"]).describe("The intent of the user's message. 'undo' if they want to cancel the previous action, revert the state, or delete the last conversation exchange. 'chat' for any other regular conversation or questions.")
                    })
                );
                // 2. 판단 실행: 사용자의 마지막 메시지를 보고 'undo'인지 'chat'인지 결정합니다.
                const { intent } = await intentClassifier.invoke([
                    new SystemMessage("Analyze the user's input and determine if they want to undo/revert their last action or if it's a regular chat message."),
                    lastMessage
                ]);
                // 3. 분기 처리: 'undo'라면 메인 랭그래프(graph)를 실행하지 않고 바로 시간 여행 로직을 태웁니다.
                if (intent === "undo") {
                    const history = [];
                    for await (const state of graph.getStateHistory(config)) {
                        history.push(state);
                        if (history.length >= 2) break;
                    }

                    if (history.length >= 2) {
                        const previousState = history[1];
                        // 과거 상태로 현재 상태를 덮어씀 (Time Travel)
                        await graph.updateState(config, previousState.values);

                        const payload = JSON.stringify({
                            content: "◀️ **[시스템]** 사용자님의 의도를 '취소'로 이해하여 직전 단계로 상태를 되돌렸습니다.",
                            isUndo: true
                        });
                        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                        controller.close();
                        return;
                    } else {
                        const payload = JSON.stringify({ content: "❌ 되돌릴 과거 기록이 없습니다." });
                        controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                        controller.close();
                        return;
                    }
                }
                // 4. 통과: 'chat'인 경우에만 아래에 있는 메인 랭그래프 코드가 실행됩니다.
                const currentState = await graph.getState(config);


                // 7. Resume logic: 만약 그래프가 일시 정지 상태이고 사용자가 '승인'을 입력했다면 null을 전달하여 재개합니다.

                const isInterrupted = currentState.next.length > 0;
                const userApproved = lastMessage.content.toLowerCase().includes("승인") ||
                    lastMessage.content.toLowerCase().includes("approve");

                let inputs = null;
                if (isInterrupted && userApproved) {
                    inputs = null; // Resume from interrupt
                } else {
                    inputs = { messages: [lastMessage] };
                }

                // Stream events from the graph
                const eventStream = await graph.streamEvents(inputs, config);

                for await (const { event, data } of eventStream) {
                    // Filter for chat model streaming events
                    if (event === "on_chat_model_stream") {
                        const token = data.chunk?.content;
                        if (token) {
                            const payload = JSON.stringify({ content: token });
                            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                        }
                    }
                }

                // 8. 실행 종료 후 다시 상태를 확인하여 승인이 필요한지 체크합니다.
                const finalState = await graph.getState(config);
                if (finalState.next.length > 0) {
                    const payload = JSON.stringify({
                        content: "\n\n⚠️ **[시스템]** 도구 실행을 위해 사용자의 승인이 필요합니다. (승인을 원하시면 '**승인**'이라고 입력해주세요)",
                        isInterrupt: true
                    });
                    controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                }


                // Signal end of stream
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                controller.close();
            } catch (error) {
                console.error("Streaming error:", error);
                controller.error(error);
            }
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    });
}
