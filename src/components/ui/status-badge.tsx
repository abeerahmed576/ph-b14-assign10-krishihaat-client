import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-(--status-open-bg) text-(--status-open-fg)" },
  pending: { label: "Pending", className: "bg-(--status-pending-bg) text-(--status-pending-fg)" },
  dispatched: {
    label: "Dispatched",
    className: "bg-(--status-dispatched-bg) text-(--status-dispatched-fg)",
  },
  delivered: {
    label: "Delivered",
    className: "bg-(--status-delivered-bg) text-(--status-delivered-fg)",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-(--status-delivered-bg) text-(--status-delivered-fg)",
  },
  paid: { label: "Paid", className: "bg-(--status-delivered-bg) text-(--status-delivered-fg)" },
  complete: {
    label: "Complete",
    className: "bg-(--status-delivered-bg) text-(--status-delivered-fg)",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-(--status-danger-bg) text-(--status-danger-fg)",
  },
  failed: { label: "Failed", className: "bg-(--status-danger-bg) text-(--status-danger-fg)" },
  soldout: {
    label: "Sold Out",
    className: "bg-(--status-danger-bg) text-(--status-danger-fg)",
  },
  refundpending: {
    label: "Refund Pending",
    className: "bg-(--status-pending-bg) text-(--status-pending-fg)",
  },
  unpaid: { label: "Unpaid", className: "bg-(--status-neutral-bg) text-(--status-neutral-fg)" },
  verified: {
    label: "Verified",
    className: "bg-(--status-delivered-bg) text-(--status-delivered-fg)",
  },
  unverified: {
    label: "Unverified",
    className: "bg-(--status-pending-bg) text-(--status-pending-fg)",
  },
  active: { label: "Active", className: "bg-(--status-open-bg) text-(--status-open-fg)" },
  inactive: {
    label: "Inactive",
    className: "bg-(--status-neutral-bg) text-(--status-neutral-fg)",
  },
};

function formatStatusLabel(status: string): string {
  return status
    .replace(/[_-]+/g, " ")
    .replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .trim();
}

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status.replace(/[\s_-]+/g, "").toLowerCase();
  const entry = STATUS_STYLES[key] ?? {
    label: formatStatusLabel(status),
    className: "bg-(--status-neutral-bg) text-(--status-neutral-fg)",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        entry.className,
        className,
      )}
    >
      {entry.label}
    </span>
  );
}
