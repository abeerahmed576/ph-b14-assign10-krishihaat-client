function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** e.g. Dec 28, 2026 */
export function formatDate(value: string | Date): string {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** e.g. Dec 28, 2026, 01:00 PM */
export function formatDateTime(value: string | Date): string {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function isPastDate(value: string | Date): boolean {
  const date = toDate(value);
  return date ? date.getTime() < Date.now() : false;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** e.g. BDT 120 */
export function formatBDT(amount: number): string {
  return `BDT ${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}
