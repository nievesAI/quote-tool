"use client";

import { normalizeStatus, statusLabel } from "@/lib/ui";

type Pill = {
  key: string; // "" for all, otherwise normalized or raw
  label: string;
  rawStatus: string; // "" for all
};

type Props = {
  allStatuses: string[];
  countsByNormalized: Record<string, number>;
  total: number;
  activeStatus: string; // raw status value from select/pill, "" means all
  onPick: (status: string) => void;
};

function pillBase(active: boolean) {
  return [
    "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition",
    active
      ? "bg-slate-900 text-white shadow-sm"
      : "bg-white text-slate-800 ring-1 ring-inset ring-slate-200 hover:bg-slate-50",
  ].join(" ");
}

export function StatusPills({ allStatuses, countsByNormalized, total, activeStatus, onPick }: Props) {
  const activeKey = activeStatus ? normalizeStatus(activeStatus) : "";

  const pills: Pill[] = [
    { key: "", label: `${total} products`, rawStatus: "" },
    ...allStatuses.map((s) => {
      const k = normalizeStatus(s);
      const label = statusLabel(s);
      const count = countsByNormalized[k] ?? 0;
      return { key: k, label: `${count} ${label}`, rawStatus: s };
    }),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap gap-2">
        {pills.map((p) => {
          const isActive = p.key === "" ? activeKey === "" : p.key === activeKey;
          return (
            <button
              key={p.key || "all"}
              type="button"
              className={pillBase(isActive)}
              onClick={() => onPick(p.rawStatus)}
              title={p.label}
            >
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

