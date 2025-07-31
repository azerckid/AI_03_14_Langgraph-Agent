import type { ActionFunctionArgs } from "react-router";
import { graph } from "~/agent/langgraph";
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
                // Stream events from the graph
                // thread_id를 전달하여 서버 측 메모리 기능을 활성화합니다.
                // 클라이언트가 전체 대화 내역을 보내더라도, 서버 메모리를 사용하므로 
                // 마지막 메시지만 전달하여 대화 맥락 중복을 방지합니다.
                const lastMessage = inputMessages[inputMessages.length - 1];

                const eventStream = await graph.streamEvents(
                    { messages: [lastMessage] },
                    {
                        version: "v2",
                        configurable: { thread_id: "1" }, // 테스트를 위해 우선 고정된 thread_id 사용
                        recursionLimit: 50
                    }
                );


                for await (const { event, data } of eventStream) {
                    // Filter for chat model streaming events
                    if (event === "on_chat_model_stream") {
                        const token = data.chunk?.content;
                        if (token) {
                            // Send token as a server-sent event
                            // Format: data: <token>\n\n
                            // We use JSON to safely encapsulate newlines etc across the stream if needed, 
                            // but simpler text stream is often fine. Let's use JSON for safety.
                            const payload = JSON.stringify({ content: token });
                            controller.enqueue(encoder.encode(`data: ${payload}\n\n`));
                        }
                    }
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
