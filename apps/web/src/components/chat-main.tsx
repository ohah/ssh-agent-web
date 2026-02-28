import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare } from "lucide-react";

export function ChatMain() {
  return (
    <>
      {/* Messages area - grows to fill */}
      <ScrollArea className="flex-1">
        <div className="mx-auto max-w-3xl px-3 py-6 sm:px-4 sm:py-8">
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-center text-muted-foreground">
            <MessageSquare className="size-12" />
            <p className="text-lg font-medium">SSH Agent Web</p>
            <p className="text-sm">
              원격 SSH 터미널을 웹에서 사용할 수 있습니다.
              <br />
              새 대화를 시작하거나 기기에서 연결을 추가하세요.
            </p>
          </div>
        </div>
      </ScrollArea>
    </>
  );
}
