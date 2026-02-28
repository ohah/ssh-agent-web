/**
 * SSH Agent Web - Server
 * 터미널 세션을 WebSocket으로 브릿지 (Bun PTY 사용)
 * 새 대화 = SSH_AGENT_USER_CWD 로 이동 후 agent 실행
 */
import path from "path";
import { existsSync } from "fs";

// 프로젝트 루트 .env 로드 (import.meta.dir = apps/server/src 이므로 3단계 상위가 루트)
const rootDir = path.resolve(import.meta.dir, "..", "..", "..");
const envPath = path.join(rootDir, ".env");
try {
  const f = Bun.file(envPath);
  if (await f.exists()) {
    const text = await f.text();
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim().replace(/^["'`]|["'`]$/g, "");
        if (key) process.env[key] = val;
      }
    }
  }
} catch (_) {}

const PORT = 12308;
const WS_PATH = "/terminal";
const WS_PATH_AGOK = "/terminal/agok";

// agok 터미널 cwd (환경변수 SSH_AGENT_USER_CWD, 없으면 프로젝트 documents/users/agok)
const defaultUserCwd = path.resolve(rootDir, "documents", "users", "agok");
const rawCwd = process.env.SSH_AGENT_USER_CWD?.trim();
const AGOK_CWD = rawCwd
  ? path.isAbsolute(rawCwd)
    ? path.resolve(rawCwd)
    : path.resolve(rootDir, rawCwd)
  : defaultUserCwd;

const server = Bun.serve({
  port: PORT,
  hostname: "0.0.0.0",
  fetch(req, server) {
    const url = new URL(req.url);
    const pathname = url.pathname;
    const isAgok = pathname === WS_PATH_AGOK;
    if ((pathname === WS_PATH || isAgok) && server.upgrade(req, { data: { agok: isAgok } })) {
      return undefined;
    }
    return new Response(
      "SSH Agent Web Server\n\nTerminal: ws://localhost:" + PORT + WS_PATH + "\nUser agok: ws://localhost:" + PORT + WS_PATH_AGOK,
      { headers: { "Content-Type": "text/plain; charset=utf-8" } }
    );
  },
  websocket: {
    open(ws) {
      const agok = (ws.data as { agok?: boolean })?.agok ?? false;
      let cwd: string | undefined = agok ? AGOK_CWD : undefined;
      if (cwd && !existsSync(cwd)) {
        console.warn("SSH_AGENT_USER_CWD path does not exist:", cwd);
        cwd = undefined;
      }
      const spawnOpts = {
        ...(cwd && { cwd }),
        env: { ...process.env, TERM: "xterm-256color" },
        terminal: {
          cols: 80,
          rows: 24,
          data(_term: unknown, data: Buffer | string) {
            try {
              ws.send(data);
            } catch (_) {}
          },
        },
      };
      let shell: ReturnType<typeof Bun.spawn>;
      try {
        shell = Bun.spawn([process.env.SHELL || "zsh"], spawnOpts);
      } catch (err) {
        if (cwd) {
          console.warn("Spawn with cwd failed, retrying without cwd:", err);
          try {
            shell = Bun.spawn([process.env.SHELL || "zsh"], {
              env: spawnOpts.env,
              terminal: spawnOpts.terminal,
            });
          } catch (err2) {
            console.error("Terminal spawn failed:", err2);
            try {
              ws.close(1011, "spawn failed");
            } catch (_) {}
            return;
          }
        } else {
          console.error("Terminal spawn failed:", err);
          try {
            ws.close(1011, "spawn failed");
          } catch (_) {}
          return;
        }
      }

      (ws as unknown as { _shell: typeof shell })._shell = shell;
      if (agok) {
        queueMicrotask(() => {
          const s = (ws as unknown as { _shell?: { terminal?: { write: (d: string | BufferSource) => number } } })._shell;
          try {
            s?.terminal?.write("agent\n");
          } catch (_) {}
        });
      }
      shell.exited.then(() => {
        try {
          ws.close();
        } catch (_) {}
      });
    },
    message(ws, message) {
      const shell = (ws as unknown as { _shell?: { terminal?: { write: (d: string | BufferSource) => number } } })._shell;
      if (!shell?.terminal) return;
      const data = typeof message === "string" ? message : new TextDecoder().decode(message);
      try {
        shell.terminal.write(data);
      } catch (_) {}
    },
    close(ws) {
      const shell = (ws as unknown as { _shell?: { kill: (s?: number) => void; terminal?: { close: () => void } } })._shell;
      if (shell?.terminal) {
        try {
          shell.terminal.close();
        } catch (_) {}
      }
      if (shell?.kill) {
        try {
          shell.kill(9);
        } catch (_) {}
      }
    },
  },
});

console.log("SSH Agent Server listening on http://localhost:" + server.port);
console.log("Terminal WebSocket: ws://localhost:" + server.port + WS_PATH);
console.log("agok cwd:", AGOK_CWD, existsSync(AGOK_CWD) ? "(exists)" : "(missing)");
