import React from "react";
import { useLineupStore } from "@/store/useLineupStore";

const FORMATION_OPTIONS = ["4-3-3", "4-4-2", "4-2-3-1", "3-5-2", "5-3-2", "4-1-4-1", "3-4-3", "4-5-1"];

interface FormationSelectorProps {
  className?: string;
}

export function FormationSelector({ className = "" }: FormationSelectorProps) {
  const { formation, setFormation } = useLineupStore();

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Formasyon Seç</span>
      <div className="flex flex-wrap gap-2 bg-slate-900/80 p-1.5 rounded-lg border border-slate-800">
        {FORMATION_OPTIONS.map((opt) => (
          <button
            key={opt}
            onClick={() => setFormation(opt)}
            className={`flex-1 px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              formation === opt
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/20"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
