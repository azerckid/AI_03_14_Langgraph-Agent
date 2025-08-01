import { useState } from "react";

export interface Message {
    role: "user" | "assistant";
    content: string;
}

export function useChat() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const sendMessage = async (messsageText: string) => {
        if (!messsageText.trim() || isLoading) return;

        const userMessage: Message = { role: "user", content: messsageText };

        // Optimistically update messages with user input and empty assistant message
        setMessages((prev) => [
            ...prev,
            userMessage,
            { role: "assistant", content: "" }
        ]);
        setInput("");
        setIsLoading(true);

        try {
            // Include the new user message in the history sent to the API
            // Note: In a real app, you might only send the new message and handle history on the server,
            // or send a limited history window.
            const conversationHistory = [...messages, userMessage];

            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: conversationHistory }),
            });

            if (!response.ok) throw new Error("Failed to send message");
            if (!response.body) throw new Error("No response body");

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let assistantMessage = "";

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split("\n\n");

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        const dataStr = line.replace("data: ", "").trim();
                        if (dataStr === "[DONE]") break;

                        try {
                            const data = JSON.parse(dataStr);
                            if (data.isUndo) {
                                // Undo 로직: 
                                // 1. 현재 입력한 '실행 취소' 메시지 + 낙관적 업데이트된 빈 응답 제거
                                // 2. 그 직전의 대화 쌍(사용자 질문 + 이전 AI 응답) 제거
                                setMessages((prev) => {
                                    // 마지막 2개(현재 undo 명령) + 그 전 2개(되돌릴 대상) = 총 4개 제거
                                    return prev.slice(0, -4);
                                });
                                break;
                            }

                            if (data.content) {
                                assistantMessage += data.content;

                                setMessages((prev) => {
                                    const updated = [...prev];
                                    updated[updated.length - 1] = {
                                        role: "assistant",
                                        content: assistantMessage
                                    };
                                    return updated;
                                });

                                // 만약 인터럽트 알림이라면 스트림 중단 (더 이상의 토큰은 없음)
                                if (data.isInterrupt) break;
                            }

                        } catch (e) {
                            console.error("Error parsing SSE JSON", e);
                        }
                    }
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        messages,
        input,
        setInput,
        isLoading,
        sendMessage,
        setMessages
    };
}
