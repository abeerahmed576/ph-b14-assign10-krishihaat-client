import type { ReactNode } from "react";

export default function StatCard({
  icon,
  label,
  value,
  subLabel,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  subLabel?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
      {subLabel ? <p className="mt-0.5 text-xs text-muted-foreground">{subLabel}</p> : null}
    </div>
  );
}
