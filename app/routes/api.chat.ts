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
                // We focus on 'on_chat_model_stream' events to get tokens as they are generated
                const eventStream = await graph.streamEvents(
                    { messages: inputMessages },
                    { version: "v2" }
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
