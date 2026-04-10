export const UI = {
  brand: {
    bg: "#F5F3FF",
    primary: "#7C3AED",
  },
} as const;

export type StatusKind =
  | "Order confirmed"
  | "Unable to source"
  | "Waiting client reply"
  | "Client interested"
  | "Sample stage"
  | "Quoted"
  | "Other";

export function normalizeStatus(s: string): StatusKind {
  const v = (s || "").trim();
  if (v === "Order confirmed") return "Order confirmed";
  if (v === "Unable to source") return "Unable to source";
  if (v === "Waiting client reply") return "Waiting client reply";
  if (v === "Client interested ⭐" || v === "Client interested") return "Client interested";
  if (v === "Sample stage") return "Sample stage";
  if (v === "Quoted") return "Quoted";
  return "Other";
}

export function statusLabel(raw: string): string {
  const k = normalizeStatus(raw);
  if (k === "Client interested") return "Client interested ⭐";
  if (k === "Other") return raw?.trim() || "—";
  return k;
}

export function statusBadgeClasses(raw: string): string {
  const k = normalizeStatus(raw);
  switch (k) {
    case "Order confirmed":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "Unable to source":
      return "bg-pink-50 text-pink-700 ring-pink-200";
    case "Waiting client reply":
      return "bg-amber-50 text-amber-800 ring-amber-200";
    case "Client interested":
      return "bg-orange-50 text-orange-800 ring-orange-200";
    case "Sample stage":
      return "bg-sky-50 text-sky-700 ring-sky-200";
    case "Quoted":
      return "bg-violet-50 text-violet-700 ring-violet-200";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}
