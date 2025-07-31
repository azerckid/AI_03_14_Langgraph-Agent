import { HugeiconsIcon } from "@hugeicons/react";
import { AiChat02Icon } from "@hugeicons/core-free-icons";
import { Button } from "~/components/ui/button";
import type { Message } from "~/hooks/use-chat";

interface MessageListProps {
    messages: Message[];
    isLoading: boolean;
    onSuggestionClick: (suggestion: string) => void;
}

export function MessageList({ messages, isLoading, onSuggestionClick }: MessageListProps) {
    if (messages.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center space-y-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                    <HugeiconsIcon icon={AiChat02Icon} size={24} className="text-primary" />
                </div>
                <h2 className="text-2xl font-semibold">What can I help with?</h2>

                <div className="flex flex-wrap justify-center gap-2 max-w-2xl mt-8">
                    {["Create a workout plan", "Explain quantum computing", "Plan a trip to Japan", "Debug Javascript Code"].map((suggestion) => (
                        <Button
                            key={suggestion}
                            variant="outline"
                            className="h-auto py-2 px-4 rounded-full text-muted-foreground hover:text-foreground border-muted-foreground/20 hover:border-foreground/20 bg-transparent text-sm font-normal"
                            onClick={() => onSuggestionClick(suggestion)}
                        >
                            {suggestion}
                        </Button>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 py-4">
            {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                            <HugeiconsIcon icon={AiChat02Icon} size={18} className="text-primary" />
                        </div>
                    )}
                    <div className={`rounded-2xl px-4 py-2 max-w-[80%] ${msg.role === 'user'
                            ? 'bg-secondary text-secondary-foreground rounded-tr-sm'
                            : 'text-foreground'
                        }`}>
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                    </div>
                </div>
            ))}
            {isLoading && (
                <div className="flex gap-4 justify-start">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                        <HugeiconsIcon icon={AiChat02Icon} size={18} className="text-primary" />
                    </div>
                    <div className="flex items-center gap-1 mt-3">
                        <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce"></span>
                    </div>
                </div>
            )}
        </div>
    );
}
