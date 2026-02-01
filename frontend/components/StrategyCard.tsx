"use client";

import type { Strategy } from "@/lib/types";

const badgeStyle: Record<string, string> = {
  high: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  low: "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

function fmt(n: number) {
  return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

export default function StrategyCard({ strategy }: { strategy: Strategy }) {
  return (
    <div className="card p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="section-label mb-0">Strategy</h3>
        <span className={`px-2.5 py-0.5 rounded text-xs font-medium border ${badgeStyle[strategy.confidence]}`}>
          {strategy.confidence} confidence
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="metric text-center">
          <p className="text-xs text-zinc-500 mb-1">Counter</p>
          <p className="text-xl font-semibold text-zinc-100">{fmt(strategy.counter_offer)}</p>
        </div>
        <div className="metric text-center">
          <p className="text-xs text-zinc-500 mb-1">Target</p>
          <p className="text-xl font-semibold text-violet-400">{fmt(strategy.target_amount)}</p>
        </div>
        <div className="metric text-center">
          <p className="text-xs text-zinc-500 mb-1">Walk Away</p>
          <p className="text-xl font-semibold text-zinc-500">{fmt(strategy.walk_away)}</p>
        </div>
      </div>

      <div>
        <p className="text-xs text-zinc-500 font-medium mb-2">Leverage points</p>
        <ul className="space-y-1.5">
          {strategy.leverage_points.map((point, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-zinc-400 leading-relaxed">
              <span className="flex-shrink-0 w-1 h-1 rounded-full bg-violet-500 mt-2" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-sm text-zinc-600 leading-relaxed">{strategy.reasoning}</p>
    </div>
  );
}
