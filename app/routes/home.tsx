import { HugeiconsIcon } from "@hugeicons/react";
import { SidebarLeft01Icon, ArrowDown01Icon, Add01Icon } from "@hugeicons/core-free-icons";
import { Button } from "~/components/ui/button";
import { Sidebar } from "~/components/chat/sidebar";
import { ModelSelector } from "~/components/chat/model-selector";
import { MessageList } from "~/components/chat/message-list";
import { ChatInput } from "~/components/chat/chat-input";
import { useChat } from "~/hooks/use-chat";

export default function Home() {
  const { messages, input, setInput, isLoading, sendMessage, setMessages } = useChat();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground font-sans">
      {/* Sidebar - Desktop */}
      <Sidebar onClearChat={() => setMessages([])} />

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

        {/* Desktop Model Selector */}
        <ModelSelector />

        {/* Chat Area - Empty State / Messages */}
        <div className="flex-1 overflow-y-auto w-full max-w-3xl mx-auto px-4 pb-32 pt-10 scroll-smooth">
          <MessageList
            messages={messages}
            isLoading={isLoading}
            onSuggestionClick={(suggestion) => {
              setInput(suggestion);
              // Option: auto-submit logic could be added here or in useChat
            }}
          />
        </div>

        {/* Input Area */}
        <ChatInput
          input={input}
          setInput={setInput}
          onSubmit={() => sendMessage(input)}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}
