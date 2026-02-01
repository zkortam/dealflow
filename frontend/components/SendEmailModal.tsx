"use client";

import { useState } from "react";

interface SendEmailModalProps {
  email: string;
  subject: string;
  open: boolean;
  onClose: () => void;
  onSend: (to: string) => void | Promise<void>;
}

export default function SendEmailModal({ email, subject, open, onClose, onSend }: SendEmailModalProps) {
  const [to, setTo] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSend = async () => {
    setSending(true);
    setError("");
    try {
      await onSend(to);
    } catch {
      setError("Failed to send email. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0, 0, 0, 0.6)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="card-static p-6 w-full max-w-md space-y-4"
        style={{ background: "#18181b", animation: "fadeIn 0.2s ease" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-zinc-200">Send Email</h3>

        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1.5">Recipient</label>
          <input
            type="email"
            placeholder="recruiter@company.com"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="input"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1">Subject</label>
          <p className="text-sm text-zinc-400">{subject}</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1.5">Preview</label>
          <pre className="code-block text-xs max-h-32">{email}</pre>
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <div className="flex gap-2 justify-end pt-1">
          <button onClick={onClose} className="btn-secondary text-sm">
            Cancel
          </button>
          <button onClick={handleSend} disabled={!to || sending} className="btn-primary text-sm">
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
