import { HugeiconsIcon } from "@hugeicons/react";
import { Attachment01Icon, Search01Icon, Mic01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";

interface ChatInputProps {
    input: string;
    setInput: (value: string) => void;
    onSubmit: () => void;
    isLoading: boolean;
}

export function ChatInput({ input, setInput, onSubmit, isLoading }: ChatInputProps) {
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            if (e.nativeEvent.isComposing) return;
            e.preventDefault();
            onSubmit();
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto px-4 pb-6">
            <div className="relative flex flex-col w-full bg-secondary/40 rounded-3xl border border-transparent focus-within:border-primary/20 focus-within:bg-background focus-within:ring-1 focus-within:ring-primary/20 transition-all overflow-hidden p-2">
                <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Message ChatGPT"
                    className="min-h-[44px] max-h-[200px] border-0 focus-visible:ring-0 resize-none bg-transparent py-3 px-3 shadow-none text-base"
                    rows={1}
                />

                <div className="flex items-center justify-between px-2 pb-1">
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:bg-muted">
                            <HugeiconsIcon icon={Attachment01Icon} size={18} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:bg-muted">
                            <HugeiconsIcon icon={Search01Icon} size={18} />
                        </Button>
                    </div>

                    <div className="flex items-center gap-1">
                        {!input ? (
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-primary/90 text-primary-foreground hover:bg-primary">
                                <HugeiconsIcon icon={Mic01Icon} size={20} />
                            </Button>
                        ) : (
                            <Button
                                size="icon"
                                className="h-8 w-8 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
                                onClick={onSubmit}
                                disabled={isLoading}
                            >
                                <HugeiconsIcon icon={ArrowUp01Icon} size={16} />
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="text-center mt-2">
                <span className="text-[11px] text-muted-foreground">ChatGPT can make mistakes. Check important info.</span>
            </div>
        </div>
    );
}
