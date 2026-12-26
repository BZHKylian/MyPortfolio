"use client";

import {
  useState,
  useRef,
  useEffect,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { PROJECT_CATEGORIES } from "@/lib/projects";

/* --- Dropdown custom stylisé --- */
export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Choisir...",
}: {
  value: string;
  onChange: (val: string) => void;
  options: readonly string[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
          open
            ? "border-indigo-500 bg-zinc-950 text-white ring-2 ring-indigo-500/20"
            : "border-zinc-800 bg-zinc-950/90 text-white hover:border-zinc-700"
        }`}
      >
        <span
          className={value ? "truncate text-white" : "truncate text-zinc-500"}
        >
          {value || placeholder}
        </span>
        <svg
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
            open ? "rotate-180 text-indigo-400" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-zinc-800 bg-[#111117] p-1.5 shadow-2xl shadow-black/70">
          {options.map((opt) => {
            const isSelected = opt === value;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                  isSelected
                    ? "bg-indigo-600/20 text-indigo-300"
                    : "text-zinc-300 hover:bg-zinc-800/80 hover:text-white"
                }`}
              >
                <span>{opt}</span>
                {isSelected && (
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* --- Sélecteur multiple de catégories --- */
export function MultiCategoryPicker({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (cat: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {PROJECT_CATEGORIES.map((cat) => {
        const active = selected.includes(cat);
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onToggle(cat)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              active
                ? "border-indigo-500/60 bg-indigo-600/20 text-indigo-200 shadow-sm shadow-indigo-600/20"
                : "border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
            }`}
          >
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded border text-[10px] transition ${
                active
                  ? "border-indigo-400 bg-indigo-500 text-white"
                  : "border-zinc-700 bg-transparent"
              }`}
            >
              {active ? "✓" : ""}
            </span>
            {cat}
          </button>
        );
      })}
    </div>
  );
}

/* --- Éditeur réutilisable de liste ordonnée de textes --- */
export function StringListEditor({
  label,
  items,
  onChange,
  placeholder = "Ajoute un élément (Entrée)...",
  emptyHint,
  bulletPrefix,
  accentClass = "border-zinc-800 bg-zinc-950/70 text-zinc-200",
  maxItems = 30,
}: {
  label?: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  emptyHint?: string;
  bulletPrefix?: "number" | "check" | "plus" | "minus" | "dot";
  accentClass?: string;
  maxItems?: number;
}) {
  const [draft, setDraft] = useState("");

  function handleAdd() {
    const cleaned = draft.trim();
    if (!cleaned || items.length >= maxItems) return;
    onChange([...items, cleaned]);
    setDraft("");
  }

  function handleKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  }

  function updateAt(idx: number, val: string) {
    const next = [...items];
    next[idx] = val;
    onChange(next);
  }

  function removeAt(idx: number) {
    onChange(items.filter((_, i) => i !== idx));
  }

  function moveAt(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  }

  function renderPrefix(idx: number) {
    switch (bulletPrefix) {
      case "number":
        return `${idx + 1}.`;
      case "check":
        return "✓";
      case "plus":
        return "+";
      case "minus":
        return "−";
      default:
        return "•";
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-[11px] font-medium text-zinc-300">
          {label}
        </label>
      )}

      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((item, idx) => (
            <div
              key={`${idx}-${bulletPrefix ?? "item"}`}
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 ${accentClass}`}
            >
              <span className="w-5 shrink-0 text-center text-[11px] font-semibold text-zinc-500">
                {renderPrefix(idx)}
              </span>
              <input
                type="text"
                value={item}
                onChange={(e) => updateAt(idx, e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-xs text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => moveAt(idx, -1)}
                disabled={idx === 0}
                aria-label="Monter"
                className="px-1 text-[10px] text-zinc-400 transition hover:text-white disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveAt(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label="Descendre"
                className="px-1 text-[10px] text-zinc-400 transition hover:text-white disabled:opacity-30"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label="Retirer"
                className="px-1 text-xs text-rose-400 transition hover:text-rose-300"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 && emptyHint && (
        <p className="text-[11px] italic text-zinc-500">{emptyHint}</p>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={items.length >= maxItems}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white placeholder-zinc-500 transition focus:border-indigo-500 focus:outline-none disabled:opacity-50"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!draft.trim() || items.length >= maxItems}
          className="shrink-0 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-indigo-500/40 hover:bg-indigo-500/15 hover:text-indigo-200 disabled:opacity-40"
        >
          Ajouter
        </button>
      </div>
    </div>
  );
}
