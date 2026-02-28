import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/home.tsx"),
    route("terminal", "routes/terminal.tsx"),
    route("terminal/agok", "routes/terminal-agok.tsx"),
  ]),
] satisfies RouteConfig;
