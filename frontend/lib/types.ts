export interface FormField {
  key: string;
  label: string;
  type: "text" | "number";
  required: boolean;
  placeholder: string;
}

export interface UserInput {
  module_type: string;
  company?: string;
  role?: string;
  level?: string;
  location?: string;
  current_offer?: number;
  total_comp?: number;
  competing_offers?: number[];
  tool_name?: string;
  seats?: number;
  quoted_price?: number;
  contract_term?: string;
  current_provider?: string;
  neighborhood?: string;
  bedrooms?: number;
  current_rent?: number;
  proposed_rent?: number;
}

export interface MarketDataPoint {
  source: string;
  value: string | number | Record<string, unknown>;
  raw_text?: string;
}

export interface MarketData {
  points: MarketDataPoint[];
  summary: string;
}

export interface Strategy {
  target_amount: number;
  counter_offer: number;
  walk_away: number;
  confidence: "high" | "medium" | "low";
  leverage_points: string[];
  reasoning: string;
}

export interface NegotiationResult {
  market_data: MarketData;
  strategy: Strategy;
  email_draft: string;
  phone_script: string;
  pushback_responses: string[];
  voice_prompt?: string;
}

export interface EmailResponse {
  success: boolean;
  message: string;
}

export interface VoiceStartResponse {
  agent_id: string;
  config_override: Record<string, unknown>;
}
