"use client";

export default function GlassCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`card-static p-6 ${className}`}>{children}</div>;
}
