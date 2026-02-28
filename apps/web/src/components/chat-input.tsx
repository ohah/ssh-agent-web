import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";

export function ChatInput() {
  return (
    <div className="border-t border-border bg-background p-3 sm:p-4">
      <div className="mx-auto flex max-w-3xl gap-2 px-1 sm:px-0">
        <Input
          placeholder="메시지를 입력하세요..."
          className="min-h-10 flex-1"
          aria-label="메시지 입력"
        />
        <Button type="submit" size="icon" className="shrink-0" aria-label="전송">
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}
