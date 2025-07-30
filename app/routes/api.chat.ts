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

    const response = await graph.invoke({ messages: inputMessages });

    // The 'response' from graph.invoke contains the final state.
    // We want to return the last message (the AI's response).
    const messages = response.messages;
    const lastMessage = messages[messages.length - 1];

    return new Response(JSON.stringify({
        role: "assistant",
        content: lastMessage.content
    }), {
        headers: { "Content-Type": "application/json" },
    });
}
