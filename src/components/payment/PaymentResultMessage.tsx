import type { ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PaymentResultMessageProps = {
  tone: "success" | "error" | "warning";
  title: string;
  message: string;
  batchId?: string;
  children?: ReactNode;
};

const TONE_STYLES = {
  success: {
    Icon: CheckCircle2,
    circleClassName: "bg-(--status-delivered-bg) text-(--status-delivered-fg)",
  },
  error: {
    Icon: AlertCircle,
    circleClassName: "bg-(--status-danger-bg) text-(--status-danger-fg)",
  },
  warning: {
    Icon: AlertCircle,
    circleClassName: "bg-(--status-pending-bg) text-(--status-pending-fg)",
  },
} as const;

export default function PaymentResultMessage({
  tone,
  title,
  message,
  batchId,
  children,
}: PaymentResultMessageProps) {
  const { Icon, circleClassName } = TONE_STYLES[tone];

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-16 text-center sm:py-20">
      <span className={cn("grid size-16 place-items-center rounded-full", circleClassName)}>
        <Icon className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground">{title}</h1>
      <p className="mt-2 max-w-md text-muted-foreground">{message}</p>

      {children ?? (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {batchId ? (
            <Link
              href={`/batches/${batchId}`}
              className={cn(buttonVariants(), "h-11 rounded-full px-6")}
            >
              Back to Batch
            </Link>
          ) : null}
          <Link
            href="/batches"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-6")}
          >
            Browse Harvests
          </Link>
        </div>
      )}
    </div>
  );
}
