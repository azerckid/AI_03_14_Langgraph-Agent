import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, AiChat02Icon } from "@hugeicons/core-free-icons";
import { Button } from "~/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

export function ModelSelector() {
    return (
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
    );
}
