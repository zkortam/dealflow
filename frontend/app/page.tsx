"use client";

import { useState } from "react";
import type { FormField, NegotiationResult, UserInput } from "@/lib/types";
import { analyze } from "@/lib/api";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ModuleTab from "@/components/ModuleTab";
import GlassCard from "@/components/GlassCard";
import DynamicForm from "@/components/DynamicForm";
import ResultsPanel from "@/components/ResultsPanel";
import LoadingState from "@/components/LoadingState";

const MODULES: { key: string; label: string; fields: FormField[] }[] = [
  {
    key: "salary",
    label: "Salary",
    fields: [
      { key: "company", label: "Company", type: "text", required: true, placeholder: "Google" },
      { key: "role", label: "Job Title", type: "text", required: true, placeholder: "Senior Software Engineer" },
      { key: "level", label: "Level", type: "text", required: false, placeholder: "L5" },
      { key: "location", label: "Location", type: "text", required: true, placeholder: "San Francisco, CA" },
      { key: "current_offer", label: "Base Salary Offer", type: "number", required: true, placeholder: "185000" },
      { key: "total_comp", label: "Total Compensation", type: "number", required: false, placeholder: "280000" },
      { key: "competing_offers", label: "Competing Offers", type: "text", required: false, placeholder: "195000, 200000" },
    ],
  },
  {
    key: "saas",
    label: "SaaS Contract",
    fields: [
      { key: "tool_name", label: "SaaS Tool", type: "text", required: true, placeholder: "Datadog" },
      { key: "seats", label: "Seats", type: "number", required: true, placeholder: "50" },
      { key: "quoted_price", label: "Quoted Annual Price", type: "number", required: true, placeholder: "45000" },
      { key: "contract_term", label: "Contract Term", type: "text", required: false, placeholder: "1 year" },
      { key: "current_provider", label: "Current Provider", type: "text", required: false, placeholder: "New Relic" },
    ],
  },
  {
    key: "rent",
    label: "Rent",
    fields: [
      { key: "neighborhood", label: "Neighborhood", type: "text", required: true, placeholder: "Mission District, San Francisco" },
      { key: "bedrooms", label: "Bedrooms", type: "number", required: true, placeholder: "2" },
      { key: "current_rent", label: "Current Rent", type: "number", required: true, placeholder: "2800" },
      { key: "proposed_rent", label: "Proposed Rent", type: "number", required: true, placeholder: "3200" },
    ],
  },
];

export default function Home() {
  const [activeModule, setActiveModule] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<NegotiationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentModule = MODULES[activeModule];

  const handleSubmit = async (values: Record<string, string>) => {
    setLoading(true);
    setError(null);
    setResult(null);

    const input: UserInput = { module_type: currentModule.key };

    const rec = input as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(values)) {
      if (v === undefined || v === "") continue;
      if (k === "competing_offers") {
        rec[k] = v.split(",").map((x) => parseFloat(x.trim())).filter((x) => !isNaN(x));
      } else {
        const field = currentModule.fields.find((f) => f.key === k);
        rec[k] = field?.type === "number" ? parseFloat(v) : v;
      }
    }

    try {
      const res = await analyze(input);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className={`mx-auto w-full px-5 flex-1 ${result ? "max-w-6xl" : "max-w-2xl"} transition-all duration-500`}>
        <Header />

        {/* Tabs */}
        <div className="flex gap-1 mb-6">
          {MODULES.map((m, i) => (
            <ModuleTab
              key={m.key}
              label={m.label}
              active={i === activeModule}
              onClick={() => { setActiveModule(i); setResult(null); setError(null); }}
            />
          ))}
        </div>

        {result ? (
          /* Two-column layout: form sidebar + results */
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
            <div className="space-y-4">
              <GlassCard>
                <p className="section-label">{currentModule.label} Negotiation</p>
                <DynamicForm
                  key={currentModule.key}
                  fields={currentModule.fields}
                  onSubmit={handleSubmit}
                  loading={loading}
                />
              </GlassCard>
            </div>
            <ResultsPanel result={result} />
          </div>
        ) : (
          <>
            {/* Form */}
            <GlassCard>
              <p className="section-label">{currentModule.label} Negotiation</p>
              <DynamicForm
                key={currentModule.key}
                fields={currentModule.fields}
                onSubmit={handleSubmit}
                loading={loading}
              />
            </GlassCard>

            {/* Loading */}
            {loading && <LoadingState />}

            {/* Error */}
            {error && (
              <div className="card-static p-4 mt-4" style={{ borderColor: "rgba(239, 68, 68, 0.2)" }}>
                <p className="text-sm text-rose-400">{error}</p>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
