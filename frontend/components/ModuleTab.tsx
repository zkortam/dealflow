"use client";

interface ModuleTabProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export default function ModuleTab({ label, active, onClick }: ModuleTabProps) {
  return (
    <button
      onClick={onClick}
      className={`tab ${active ? "tab-active" : "tab-inactive"}`}
    >
      {label}
    </button>
  );
}
