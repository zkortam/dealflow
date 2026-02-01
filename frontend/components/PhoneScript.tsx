"use client";

import { useState } from "react";

export default function PhoneScript({ script }: { script: string }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="card p-6">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full text-left cursor-pointer"
      >
        <p className="section-label mb-0">Phone Script</p>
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
        style={{ maxHeight: open ? "600px" : "0", opacity: open ? 1 : 0, marginTop: open ? "0.75rem" : "0" }}
      >
        <pre className="code-block">{script}</pre>
      </div>
    </div>
  );
}
