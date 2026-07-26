"use client";

import { useEffect, useState } from "react";

/**
 * Pings the FastAPI /health endpoint on first load so cold starts happen
 * before the user asks a question.
 */
export function BackendWaker() {
  const [status, setStatus] = useState<"booting" | "ready" | "down">("booting");

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_API_URL;
    if (!url) {
      setStatus("ready");
      return;
    }
    const controller = new AbortController();
    fetch(`${url}/health`, { signal: controller.signal })
      .then((r) => setStatus(r.ok ? "ready" : "down"))
      .catch(() => setStatus("down"));
    return () => controller.abort();
  }, []);

  if (status === "ready") return null;

  return (
    <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2">
      <div className="glass flex items-center gap-2 rounded-md border border-cyber-border px-4 py-2 text-xs text-zinc-300">
        <span className="h-1.5 w-1.5 rounded-full bg-cyber-cyan" />
        {status === "booting"
          ? "Warming up portfolio assistant"
          : "Assistant backend is offline"}
      </div>
    </div>
  );
}
