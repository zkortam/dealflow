"use client";

import { useState } from "react";
import type { FormField } from "@/lib/types";
import { searchCities, formatCity } from "@/lib/cities";
import Autocomplete from "./Autocomplete";

interface DynamicFormProps {
  fields: FormField[];
  onSubmit: (values: Record<string, string>) => void;
  loading: boolean;
}

const COMPANY_SUGGESTIONS = [
  "Google", "Meta", "Apple", "Amazon", "Microsoft", "Netflix",
  "Stripe", "Airbnb", "Uber", "Salesforce", "Adobe", "Oracle",
  "Coinbase", "Databricks", "OpenAI", "Anthropic", "Figma",
  "Notion", "Slack", "Spotify", "Palantir", "Snowflake",
].map((c) => ({ label: c }));

const TERM_SUGGESTIONS = [
  { label: "Monthly" }, { label: "6 months" },
  { label: "1 year" }, { label: "2 years" }, { label: "3 years" },
];

const SAAS_SUGGESTIONS = [
  "Datadog", "Slack", "Salesforce", "HubSpot", "Jira", "Confluence",
  "Figma", "Notion", "Zoom", "AWS", "GitHub", "Linear", "Vercel",
  "New Relic", "PagerDuty", "Okta", "Snowflake", "MongoDB",
].map((c) => ({ label: c }));

function getSuggestions(fieldKey: string, query: string) {
  if (fieldKey === "location" || fieldKey === "neighborhood") {
    return searchCities(query).map((c) => ({
      label: formatCity(c),
      secondary: c.country,
    }));
  }
  if (fieldKey === "company") return COMPANY_SUGGESTIONS;
  if (fieldKey === "contract_term") return TERM_SUGGESTIONS;
  if (fieldKey === "tool_name") return SAAS_SUGGESTIONS;
  if (fieldKey === "current_provider") return SAAS_SUGGESTIONS;
  return [];
}

function hasAutocomplete(fieldKey: string) {
  return ["location", "neighborhood", "company", "contract_term", "tool_name", "current_provider"].includes(fieldKey);
}

export default function DynamicForm({ fields, onSubmit, loading }: DynamicFormProps) {
  const [values, setValues] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  const setValue = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
        {fields.map((field) => (
          <div key={field.key} className={field.key === "competing_offers" ? "md:col-span-2" : ""}>
            <label className="block text-xs font-medium text-zinc-500 mb-1.5">
              {field.label}
              {field.required && <span className="text-violet-400 ml-0.5">*</span>}
            </label>
            {hasAutocomplete(field.key) ? (
              <Autocomplete
                value={values[field.key] ?? ""}
                onChange={(v) => setValue(field.key, v)}
                suggestions={getSuggestions(field.key, values[field.key] ?? "")}
                placeholder={field.placeholder}
                required={field.required}
              />
            ) : (
              <input
                type="text"
                inputMode={field.type === "number" ? "decimal" : "text"}
                placeholder={field.placeholder}
                required={field.required}
                value={values[field.key] ?? ""}
                onChange={(e) => setValue(field.key, e.target.value)}
                className="input"
                autoComplete="off"
              />
            )}
          </div>
        ))}
      </div>

      {fields.some((f) => f.key === "competing_offers") && (
        <p className="text-xs text-zinc-600 -mt-2">
          Separate multiple offers with commas
        </p>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Analyzing...
          </span>
        ) : (
          "Analyze"
        )}
      </button>
    </form>
  );
}
