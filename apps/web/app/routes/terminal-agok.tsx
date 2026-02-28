import { Terminal } from "@/components/terminal";

export default function TerminalAgokRoute() {
  return (
    <div className="flex h-full flex-col p-3 sm:p-4">
      <h1 className="mb-2 text-base font-medium sm:text-lg">agok</h1>
      <div className="min-h-0 flex-1 rounded-lg border border-border bg-[#0c0c0c] p-1.5 sm:p-2">
        <Terminal className="h-full w-full" wsPath="/terminal/agok" />
      </div>
    </div>
  );
}
