import { statusBadgeClasses, statusLabel } from "@/lib/ui";

export function StatusBadge({ status }: { status: string }) {
  const label = statusLabel(status);
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        statusBadgeClasses(status),
      ].join(" ")}
      title={label}
    >
      {label}
    </span>
  );
}

