"use client";

import { useEffect, useState } from "react";
import { fetchBackendHealth, type HealthResponse } from "@/lib/api";

type StatusState =
  | { state: "checking" }
  | { state: "connected"; data: HealthResponse }
  | { state: "unreachable"; message: string };

export function BackendStatus() {
  const [status, setStatus] = useState<StatusState>({ state: "checking" });

  useEffect(() => {
    const controller = new AbortController();

    fetchBackendHealth(controller.signal)
      .then((data) => {
        setStatus({ state: "connected", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error ? error.message : "Unable to reach the Flask API backend.";
        setStatus({ state: "unreachable", message });
      });

    return () => controller.abort();
  }, []);

  return (
    <div
      className="mt-10 rounded-full border border-sand bg-ivory/80 px-6 py-3 text-sm text-earth"
      role="status"
      aria-live="polite"
    >
      {status.state === "checking" && (
        <span className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
          Checking backend connectivity&hellip;
        </span>
      )}
      {status.state === "connected" && (
        <span className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-terracotta" aria-hidden="true" />
          API Connected &mdash; {status.data.service} v{status.data.version} ({status.data.status})
        </span>
      )}
      {status.state === "unreachable" && (
        <span className="flex items-center gap-2.5 text-earth/80">
          <span className="h-2 w-2 rounded-full bg-earth/40" aria-hidden="true" />
          API Unreachable &mdash; {status.message}
        </span>
      )}
    </div>
  );
}
