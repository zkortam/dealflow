import type { EmailResponse, NegotiationResult, UserInput, VoiceStartResponse } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function analyze(input: UserInput): Promise<NegotiationResult> {
  const res = await fetch(`${BASE_URL}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Analysis failed");
  }
  return res.json();
}

export async function sendEmail(to: string, subject: string, body: string): Promise<EmailResponse> {
  const res = await fetch(`${BASE_URL}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to, subject, body }),
  });
  if (!res.ok) {
    return { success: false, message: `Request failed: ${res.statusText}` };
  }
  return res.json();
}

export async function voiceStart(scenario_prompt: string, first_message: string): Promise<VoiceStartResponse> {
  const res = await fetch(`${BASE_URL}/api/voice/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenario_prompt, first_message }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Voice start failed");
  }
  return res.json();
}
