import { HugeiconsIcon } from "@hugeicons/react";
import { AiChat02Icon, Add01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { Button } from "~/components/ui/button";

interface SidebarProps {
    onClearChat: () => void;
}

export function Sidebar({ onClearChat }: SidebarProps) {
    const chatHistory = [
        { title: "React Router v7 Setup", date: "Today" },
        { title: "Tailwind CSS Styling", date: "Yesterday" },
        { title: "AI Agent Architecture", date: "Previous 7 Days" },
        { title: "Project Brainstorming", date: "Previous 7 Days" },
        { title: "LangGraph Integration Test", date: "Previous 7 Days" }, // Added more dummy data
    ];

    return (
        <aside className="w-[260px] hidden md:flex flex-col bg-sidebar border-r border-sidebar-border h-full transition-all">
            <div className="p-3">
                <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 h-10 px-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    onClick={onClearChat}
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
                <div className="space-y-4">
                    <div>
                        <h3 className="px-2 text-xs font-medium text-muted-foreground mb-2">Today</h3>
                        <div className="space-y-1">
                            {chatHistory.filter(h => h.date === "Today").map((chat, i) => (
                                <HistoryItem key={i} title={chat.title} />
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="px-2 text-xs font-medium text-muted-foreground mb-2">Yesterday</h3>
                        <div className="space-y-1">
                            {chatHistory.filter(h => h.date === "Yesterday").map((chat, i) => (
                                <HistoryItem key={i} title={chat.title} />
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="px-2 text-xs font-medium text-muted-foreground mb-2">Previous 7 Days</h3>
                        <div className="space-y-1">
                            {chatHistory.filter(h => h.date === "Previous 7 Days").map((chat, i) => (
                                <HistoryItem key={i} title={chat.title} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-3 mt-auto border-t border-sidebar-border">
                <UserProfile />
            </div>
        </aside>
    );
}

function HistoryItem({ title }: { title: string }) {
    return (
        <Button
            variant="ghost"
            className="w-full justify-start h-9 px-2 text-sm font-normal text-sidebar-foreground overflow-hidden text-ellipsis whitespace-nowrap hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group relative"
        >
            <span className="truncate w-full text-left">{title}</span>
            <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center bg-sidebar-accent shadow-[-10px_0_10px_0_var(--sidebar-accent)]">
                <HugeiconsIcon icon={MoreHorizontalIcon} size={16} />
            </div>
        </Button>
    )
}

function UserProfile() {
    return (
        <Button variant="ghost" className="w-full justify-start gap-2 px-2 h-12 hover:bg-sidebar-accent">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-medium uppercase text-muted-foreground">NB</div>
            <div className="flex flex-col items-start text-left text-sm leading-tight">
                <span className="font-medium">User Name</span>
                <span className="text-xs text-muted-foreground">Free Plan</span>
            </div>
        </Button>
    )
}
