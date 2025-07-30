import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  Search01Icon,
  SidebarLeft01Icon,
  Mic01Icon,
  Attachment01Icon,
  MoreHorizontalIcon,
  ArrowDown01Icon,
  AiChat02Icon,
  ArrowUp01Icon
} from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user" as const, content: input };
    const newMessages = [...messages, userMessage];

    // Optimistically update messages with user input and empty assistant message
    setMessages((prev) => [
      ...prev,
      userMessage,
      { role: "assistant", content: "" }
    ]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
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

        // Split by double newline to handle multiple data packets in one chunk (SSE standard)
        const lines = chunk.split("\n\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "").trim();
            if (dataStr === "[DONE]") break;

            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                assistantMessage += data.content;

                // Update the last message (assistant's) with accumulated content
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    role: "assistant",
                    content: assistantMessage
                  };
                  return updated;
                });
              }
            } catch (e) {
              console.error("Error parsing SSE JSON", e);
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
      // Optional: Show error toast or message
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (e.nativeEvent.isComposing) return;
      e.preventDefault();
      handleSubmit();
    }
  };

  const chatHistory = [
    { title: "React Router v7 Setup", date: "Today" },
    { title: "Tailwind CSS Styling", date: "Yesterday" },
    { title: "AI Agent Architecture", date: "Previous 7 Days" },
    { title: "Project Brainstorming", date: "Previous 7 Days" },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground font-sans">
      {/* Sidebar - Desktop */}
      <aside className="w-[260px] hidden md:flex flex-col bg-sidebar border-r border-sidebar-border h-full transition-all">
        <div className="p-3">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 h-10 px-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={() => setMessages([])} // Clear chat on new chat
          >
            <div className="flex items-center justify-between w-full">
              <span className="flex items-center gap-2 font-medium">
                <div className="w-6 h-6 rounded-sm bg-primary/10 flex items-center justify-center">
                  <HugeiconsIcon icon={AiChat02Icon} size={16} className="text-primary" />
                </div>
                New chat
              </span>
              <HugeiconsIcon icon={Add01Icon} size={18} className="text-muted-foreground" />
            </div>
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 scrollbar-hide">
          {/* Static history for now */}
          <div className="space-y-4">
            <div>
              <h3 className="px-2 text-xs font-medium text-muted-foreground mb-2">Today</h3>
              <div className="space-y-1">
                {chatHistory.filter(h => h.date === "Today").map((chat, i) => (
                  <Button
                    key={i}
                    variant="ghost"
                    className="w-full justify-start h-9 px-2 text-sm font-normal text-sidebar-foreground overflow-hidden text-ellipsis whitespace-nowrap hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group relative"
                  >
                    <span className="truncate w-full text-left">{chat.title}</span>
                    <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center bg-sidebar-accent shadow-[-10px_0_10px_0_var(--sidebar-accent)]">
                      <HugeiconsIcon icon={MoreHorizontalIcon} size={16} />
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="px-2 text-xs font-medium text-muted-foreground mb-2">Yesterday</h3>
              <div className="space-y-1">
                {chatHistory.filter(h => h.date === "Yesterday").map((chat, i) => (
                  <Button
                    key={i}
                    variant="ghost"
                    className="w-full justify-start h-9 px-2 text-sm font-normal text-sidebar-foreground overflow-hidden text-ellipsis whitespace-nowrap hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  >
                    <span className="truncate w-full text-left">{chat.title}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="px-2 text-xs font-medium text-muted-foreground mb-2">Previous 7 Days</h3>
              <div className="space-y-1">
                {chatHistory.filter(h => h.date === "Previous 7 Days").map((chat, i) => (
                  <Button
                    key={i}
                    variant="ghost"
                    className="w-full justify-start h-9 px-2 text-sm font-normal text-sidebar-foreground overflow-hidden text-ellipsis whitespace-nowrap hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  >
                    <span className="truncate w-full text-left">{chat.title}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 mt-auto border-t border-sidebar-border">
          <Button variant="ghost" className="w-full justify-start gap-2 px-2 h-12 hover:bg-sidebar-accent">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-medium uppercase text-muted-foreground">NB</div>
            <div className="flex flex-col items-start text-left text-sm leading-tight">
              <span className="font-medium">User Name</span>
              <span className="text-xs text-muted-foreground">Free Plan</span>
            </div>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full min-w-0 bg-background relative">
        {/* Header - Mobile */}
        <header className="flex items-center justify-between px-4 py-2 h-14 sticky top-0 z-10 w-full md:hidden">
          <Button variant="ghost" size="icon" className="-ml-2">
            <HugeiconsIcon icon={SidebarLeft01Icon} size={24} />
          </Button>
          <div className="flex items-center gap-1 font-medium">
            ChatGPT <HugeiconsIcon icon={ArrowDown01Icon} size={16} className="text-muted-foreground" />
          </div>
          <Button variant="ghost" size="icon">
            <HugeiconsIcon icon={Add01Icon} size={24} />
          </Button>
        </header>

        {/* Desktop Model Selector (Top Left in Main) */}
        <div className="hidden md:flex items-center p-3 sticky top-0 bg-background/95 backdrop-blur z-10">
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none">
              <Button variant="ghost" className="text-lg font-semibold text-foreground/80 hover:bg-accent/50 gap-1 px-3 py-6 h-auto pointer-events-none">
                ChatGPT 4o <HugeiconsIcon icon={ArrowDown01Icon} size={18} className="text-muted-foreground/70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64 p-2">
              <DropdownMenuItem className="flex items-center justify-between p-3 cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                    <HugeiconsIcon icon={AiChat02Icon} size={18} />
                  </div>
                  <div>
                    <div className="font-medium">GPT-4o</div>
                    <div className="text-xs text-muted-foreground">Great for most tasks</div>
                  </div>
                </div>
                <div className="h-2 w-2 rounded-full bg-primary" />
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-3 p-3 cursor-pointer">
                <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-muted-foreground">
                  <HugeiconsIcon icon={AiChat02Icon} size={18} />
                </div>
                <div>
                  <div className="font-medium">GPT-4o mini</div>
                  <div className="text-xs text-muted-foreground">Faster for everyday tasks</div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Chat Area - Empty State / Messages */}
        <div className="flex-1 overflow-y-auto w-full max-w-3xl mx-auto px-4 pb-32 pt-10 scroll-smooth">
          {messages.length === 0 ? (
            /* Empty State */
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
                    onClick={() => {
                      setInput(suggestion);
                      // Optional: auto-submit
                    }}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            /* Message List */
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
          )}
        </div>

        {/* Input Area */}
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
                    onClick={handleSubmit}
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
      </main>
    </div>
  );
}
