import { useEffect, useRef, useState } from "react";
import { Terminal as XTerm } from "xterm";
import { FitAddon } from "@xterm/addon-fit";
import "xterm/css/xterm.css";

const WS_PORT = 12308;

function getWsUrl(path: string): string {
  if (typeof window === "undefined") return "";
  return `ws://${window.location.hostname}:${WS_PORT}${path}`;
}

export function Terminal({
  className,
  wsPath = "/terminal",
}: { className?: string; wsPath?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [connectionFailed, setConnectionFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const wsUrl = getWsUrl(wsPath);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !wsUrl) return;

    setConnectionFailed(false);
    let hadOpened = false;

    const isNarrow = typeof window !== "undefined" && window.innerWidth < 640;
    const term = new XTerm({
      cursorBlink: true,
      theme: {
        background: "#0c0c0c",
        foreground: "#e0e0e0",
        cursor: "#e0e0e0",
        cursorAccent: "#0c0c0c",
      },
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      fontSize: isNarrow ? 12 : 14,
    });
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(el);
    fitAddon.fit();

    const ws = new WebSocket(wsUrl);
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
      hadOpened = true;
      term.writeln("터미널에 연결되었습니다.");
    };
    ws.onmessage = (ev) => {
      const data = typeof ev.data === "string" ? ev.data : new TextDecoder().decode(ev.data);
      term.write(data);
    };
    ws.onclose = () => {
      term.writeln("\r\n\r\n연결이 종료되었습니다.");
      if (!hadOpened) setConnectionFailed(true);
    };
    ws.onerror = () => {
      term.writeln(`\r\n\r\nWebSocket 오류. 서버(${WS_PORT})가 실행 중인지 확인하세요.`);
      setConnectionFailed(true);
    };

    term.onData((data) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(data);
    });

    const resizeObserver = new ResizeObserver(() => fitAddon.fit());
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      ws.close();
      term.dispose();
    };
  }, [retryCount, wsUrl]);

  return (
    <div className="relative h-full min-h-[320px] w-full">
      <div
        ref={containerRef}
        className={className}
        style={{ height: "100%", minHeight: 320 }}
      />
      {connectionFailed && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center">
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:opacity-90"
          >
            재연결
          </button>
        </div>
      )}
    </div>
  );
}
