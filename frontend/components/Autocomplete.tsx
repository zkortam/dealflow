"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface AutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  suggestions: { label: string; secondary?: string }[];
  placeholder?: string;
  required?: boolean;
  inputMode?: "text" | "decimal";
}

export default function Autocomplete({
  value,
  onChange,
  suggestions,
  placeholder,
  required,
  inputMode = "text",
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filtered, setFiltered] = useState(suggestions);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filter = useCallback(
    (q: string) => {
      if (!q || q.length < 1) return [];
      const lq = q.toLowerCase();
      return suggestions.filter(
        (s) =>
          s.label.toLowerCase().includes(lq) ||
          (s.secondary && s.secondary.toLowerCase().includes(lq))
      );
    },
    [suggestions]
  );

  const handleChange = (val: string) => {
    onChange(val);
    const f = filter(val);
    setFiltered(f);
    setIsOpen(f.length > 0);
    setSelectedIndex(0);
  };

  const handleSelect = (item: { label: string }) => {
    onChange(item.label);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((i) => (i < filtered.length - 1 ? i + 1 : 0));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((i) => (i > 0 ? i - 1 : filtered.length - 1));
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[selectedIndex]) handleSelect(filtered[selectedIndex]);
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <input
        ref={inputRef}
        type="text"
        inputMode={inputMode}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => {
          const f = filter(value);
          if (f.length > 0) {
            setFiltered(f);
            setIsOpen(true);
          }
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        className="input"
        autoComplete="off"
      />
      {isOpen && filtered.length > 0 && (
        <div className="absolute z-50 left-0 w-full mt-1.5 bg-[#18181b] border border-white/[0.08] rounded-xl shadow-xl overflow-hidden animate-expand">
          <div className="max-h-[220px] overflow-y-auto">
            {filtered.map((item, i) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelect(item)}
                className={`w-full px-4 py-3 text-left text-sm transition-colors flex items-center justify-between ${
                  i === selectedIndex
                    ? "bg-white/[0.06]"
                    : "hover:bg-white/[0.04]"
                }`}
              >
                <span className="text-zinc-200 font-medium">{item.label}</span>
                {item.secondary && (
                  <span className="text-xs text-zinc-600">{item.secondary}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
