import { Link, Outlet } from "react-router-dom";
import { useUIStore } from "@/stores/ui-store";
import { Button, buttonVariants } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Menu, Plus, Terminal, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChatLayout({ className }: { className?: string }) {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <div className={cn("flex h-dvh bg-background", className)}>
      {/* Mobile: 상단 헤더 (메뉴 버튼 항상 노출) */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-card px-2 pt-[env(safe-area-inset-top)] md:hidden" style={{ minHeight: "calc(3.5rem + env(safe-area-inset-top))" }}>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="shrink-0"
          aria-label={sidebarOpen ? "사이드바 접기" : "사이드바 펼치기"}
        >
          <Menu className="size-5" />
        </Button>
        <span className="truncate text-sm font-medium">SSH Agent</span>
      </header>

      {/* Sidebar: 모바일에서 열리면 오버레이, md+ 에서는 좌측 고정 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 md:hidden"
          role="button"
          tabIndex={0}
          aria-label="사이드바 닫기"
          onClick={toggleSidebar}
          onKeyDown={(e) => e.key === "Escape" && toggleSidebar()}
        />
      )}
      <aside
        className={cn(
          "flex w-60 flex-col border-r border-border bg-card transition-[width] ease-linear",
          "fixed inset-y-0 left-0 z-50 pt-14 md:relative md:inset-auto md:pt-0",
          !sidebarOpen && "hidden md:flex md:w-16"
        )}
      >
        <div className="hidden h-14 items-center gap-2 border-b border-border px-2 md:flex">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="shrink-0"
            aria-label={sidebarOpen ? "사이드바 접기" : "사이드바 펼치기"}
          >
            <Menu className="size-5" />
          </Button>
          {sidebarOpen && (
            <span className="truncate text-sm font-medium">SSH Agent</span>
          )}
        </div>
        <ScrollArea className="flex-1 px-2 py-2">
          <div className="space-y-1">
            <Link
              to="/"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "w-full justify-start gap-2"
              )}
              onClick={() => window.innerWidth < 768 && toggleSidebar()}
            >
              <Plus className="size-4 shrink-0" />
              {sidebarOpen && <span>새 대화</span>}
            </Link>
            <Link
              to="/terminal"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "w-full justify-start gap-2"
              )}
              onClick={() => window.innerWidth < 768 && toggleSidebar()}
            >
              <Terminal className="size-4 shrink-0" />
              {sidebarOpen && <span>터미널</span>}
            </Link>
            {sidebarOpen && (
              <div className="px-2 pt-2 text-muted-foreground text-xs font-medium">User</div>
            )}
            <Link
              to="/terminal/agok"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "w-full justify-start gap-2"
              )}
              onClick={() => window.innerWidth < 768 && toggleSidebar()}
            >
              <User className="size-4 shrink-0" />
              {sidebarOpen && <span>agok</span>}
            </Link>
            <div className="rounded-md px-2 py-4 text-center text-muted-foreground text-sm">
              {sidebarOpen ? "대화 목록이 여기에 표시됩니다" : ""}
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* Main: 모바일에서 상단 헤더 높이만큼 패딩 */}
      <main className="flex min-w-0 flex-1 flex-col pt-[calc(3.5rem+env(safe-area-inset-top))] md:pt-0">
        <Outlet />
      </main>
    </div>
  );
}
