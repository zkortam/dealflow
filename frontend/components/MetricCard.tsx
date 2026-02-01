"use client";

interface MetricCardProps {
  label: string;
  value: string;
  delta?: string;
}

export default function MetricCard({ label, value, delta }: MetricCardProps) {
  return (
    <div className="metric">
      <p className="text-xs text-zinc-500 mb-1 font-medium">{label}</p>
      <p className="text-lg font-semibold text-zinc-200 tabular-nums">{value}</p>
      {delta && <p className="text-xs text-emerald-400 font-medium mt-1">{delta}</p>}
    </div>
  );
}
