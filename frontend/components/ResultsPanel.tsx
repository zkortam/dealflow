"use client";

import { useState } from "react";
import type { NegotiationResult } from "@/lib/types";
import { sendEmail, voiceStart } from "@/lib/api";
import EmailDraft from "./EmailDraft";
import PhoneScript from "./PhoneScript";
import PushbackList from "./PushbackList";
import ActionButtons from "./ActionButtons";
import SendEmailModal from "./SendEmailModal";

function fmt(n: number) {
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function MarketBar({ label, value, min, max, highlight }: { label: string; value: number; min: number; max: number; highlight?: boolean }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-zinc-500">{label}</span>
        <span className={highlight ? "text-violet-400 font-semibold" : "text-zinc-300 font-medium"}>{fmt(value)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${highlight ? "bg-violet-500" : "bg-zinc-600"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ConfidenceRing({ level }: { level: "high" | "medium" | "low" }) {
  const val = level === "high" ? 90 : level === "medium" ? 60 : 30;
  const color = level === "high" ? "#10b981" : level === "medium" ? "#f59e0b" : "#ef4444";
  const circumference = 2 * Math.PI * 28;
  const offset = circumference - (val / 100) * circumference;

  return (
    <div className="relative w-20 h-20 flex-shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
        <circle
          cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs font-bold" style={{ color }}>{val}%</span>
      </div>
    </div>
  );
}

export default function ResultsPanel({ result }: { result: NegotiationResult }) {
  const [emailModal, setEmailModal] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  const showToast = (ok: boolean, msg: string) => {
    setToast({ ok, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSendEmail = async (to: string) => {
    const res = await sendEmail(to, "Counter-Offer Discussion", result.email_draft);
    setEmailModal(false);
    showToast(res.success, res.success ? "Email sent" : res.message || "Failed to send");
  };

  const { strategy } = result;

  // Build market bar data
  const allValues = [strategy.target_amount, strategy.counter_offer, strategy.walk_away];
  const numericPoints = result.market_data.points.filter(p => typeof p.value === "number") as { source: string; value: number }[];
  numericPoints.forEach(p => allValues.push(p.value as number));
  const barMin = Math.min(...allValues) * 0.85;
  const barMax = Math.max(...allValues) * 1.1;

  const badgeStyle: Record<string, string> = {
    high: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    low: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  };

  return (
    <div className="space-y-5">
      {/* ── Top row: Strategy + Market Data side by side ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 fade-in stagger-1">

        {/* Strategy Card */}
        <div className="card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="section-label mb-0">Strategy</h3>
            <span className={`px-2.5 py-0.5 rounded text-xs font-medium border ${badgeStyle[strategy.confidence]}`}>
              {strategy.confidence}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <ConfidenceRing level={strategy.confidence} />
            <div className="flex-1 space-y-3">
              <MarketBar label="Counter" value={strategy.counter_offer} min={barMin} max={barMax} highlight />
              <MarketBar label="Target" value={strategy.target_amount} min={barMin} max={barMax} />
              <MarketBar label="Walk Away" value={strategy.walk_away} min={barMin} max={barMax} />
            </div>
          </div>

          <div className="divider" />

          <ul className="space-y-1.5">
            {strategy.leverage_points.slice(0, 3).map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-zinc-400 leading-relaxed">
                <span className="flex-shrink-0 w-1 h-1 rounded-full bg-violet-500 mt-2" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* Market Data Card */}
        <div className="card p-6 space-y-4">
          <p className="section-label">Market Data</p>
          <p className="text-sm text-zinc-500 leading-relaxed">{result.market_data.summary}</p>

          <div className="space-y-3">
            {numericPoints.map((point, i) => (
              <MarketBar key={i} label={point.source} value={point.value} min={barMin} max={barMax} />
            ))}
          </div>

          {/* Non-numeric data points */}
          <div className="grid grid-cols-2 gap-3">
            {result.market_data.points
              .filter(p => typeof p.value !== "number")
              .map((point, i) => {
                if (typeof point.value === "object" && point.value !== null) {
                  const entries = Object.entries(point.value as Record<string, unknown>);
                  return (
                    <div key={i} className="metric col-span-2">
                      <p className="text-xs font-medium text-zinc-500 mb-2">{point.source}</p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                        {entries.map(([k, v]) => (
                          <div key={k} className="flex justify-between text-xs">
                            <span className="text-zinc-600">{k.replace(/_/g, " ")}</span>
                            <span className="text-zinc-300 font-medium tabular-nums">
                              {typeof v === "number" ? v.toLocaleString() : String(v)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={i} className="metric">
                    <p className="text-xs text-zinc-500 mb-1 font-medium">{point.source}</p>
                    <p className="text-lg font-semibold text-zinc-200 tabular-nums">{String(point.value)}</p>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* ── Strategy reasoning full width ── */}
      {strategy.reasoning && (
        <div className="card p-5 fade-in stagger-2">
          <p className="text-xs text-zinc-500 font-medium mb-2">Analysis</p>
          <p className="text-sm text-zinc-400 leading-relaxed">{strategy.reasoning}</p>
          {strategy.leverage_points.length > 3 && (
            <ul className="mt-3 space-y-1.5">
              {strategy.leverage_points.slice(3).map((point, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-zinc-400 leading-relaxed">
                  <span className="flex-shrink-0 w-1 h-1 rounded-full bg-violet-500 mt-2" />
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ── Communication tools: Email + Phone side by side ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="fade-in stagger-3">
          <EmailDraft email={result.email_draft} onSend={() => setEmailModal(true)} />
        </div>
        <div className="fade-in stagger-3">
          <PhoneScript script={result.phone_script} />
        </div>
      </div>

      {/* ── Pushback Responses ── */}
      <div className="fade-in stagger-4">
        <PushbackList responses={result.pushback_responses} />
      </div>

      {/* Action Buttons */}
      <div className="fade-in stagger-5 pt-1">
        <ActionButtons
          voiceAvailable={!!result.voice_prompt}
          onSendEmail={() => setEmailModal(true)}
          onPractice={async () => {
            if (!result.voice_prompt) return;
            try {
              const res = await voiceStart(
                result.voice_prompt,
                "Hi, thanks for getting back to me about the offer. I'd love to discuss the compensation package."
              );
              window.open(
                `https://elevenlabs.io/app/conversational-ai/${res.agent_id}`,
                "_blank"
              );
            } catch {
              showToast(false, "Voice practice unavailable");
            }
          }}
        />
      </div>

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.ok ? "text-emerald-400" : "text-rose-400"}`}>
          {toast.msg}
        </div>
      )}

      {/* Email Modal */}
      <SendEmailModal
        email={result.email_draft}
        subject="Counter-Offer Discussion"
        open={emailModal}
        onClose={() => setEmailModal(false)}
        onSend={handleSendEmail}
      />
    </div>
  );
}
