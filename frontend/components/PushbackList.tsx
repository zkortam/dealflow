"use client";

import { useState } from "react";

export default function PushbackList({ responses }: { responses: string[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="card p-6">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-left cursor-pointer"
      >
        <p className="section-label mb-0">Pushback Responses</p>
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          className="text-zinc-600 transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0)" }}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: open ? "800px" : "0", opacity: open ? 1 : 0, marginTop: open ? "0.75rem" : "0" }}
      >
        <div className="space-y-2.5">
          {responses.map((r, i) => (
            <div key={i} className="flex gap-3 text-sm text-zinc-400 leading-relaxed">
              <span className="flex-shrink-0 w-5 h-5 rounded bg-violet-500/10 flex items-center justify-center text-xs font-medium text-violet-400">
                {i + 1}
              </span>
              <p className="pt-0.5">{r}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
