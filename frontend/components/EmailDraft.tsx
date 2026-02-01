"use client";

import { useState } from "react";

interface EmailDraftProps {
  email: string;
  onSend: () => void;
}

export default function EmailDraft({ email, onSend }: EmailDraftProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card p-6 space-y-3">
      <div className="flex items-center justify-between">
        <p className="section-label mb-0">Email Draft</p>
        <div className="flex gap-1.5">
          <button onClick={copy} className="btn-icon text-xs" title="Copy">
            {copied ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
            )}
          </button>
          <button onClick={onSend} className="btn-icon text-xs" title="Send">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
          </button>
        </div>
      </div>
      <pre className="code-block">{email}</pre>
    </div>
  );
}
