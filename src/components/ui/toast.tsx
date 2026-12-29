"use client";

import { Toast } from "@base-ui/react/toast";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const toastManager = Toast.createToastManager();

type ToastOptions = {
  title: string;
  description?: string;
};

export const toast = {
  success({ title, description }: ToastOptions) {
    return toastManager.add({
      type: "success",
      title,
      description,
      priority: "high",
    });
  },
  error({ title, description }: ToastOptions) {
    return toastManager.add({
      type: "error",
      title,
      description,
      priority: "high",
    });
  },
};

function ToastList() {
  const { toasts } = Toast.useToastManager();

  return toasts.map((item) => (
    <Toast.Root
      key={item.id}
      toast={item}
      className={cn(
        "[--gap:0.75rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]",
        "absolute right-0 bottom-0 left-auto z-[calc(1000-var(--toast-index))] w-full origin-bottom",
        "transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]",
        "rounded-lg border border-border bg-popover text-popover-foreground shadow-lg select-none",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        "h-(--height) data-expanded:h-(--toast-height) data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--offset-y)))]",
        "data-ending-style:opacity-0 data-limited:opacity-0 data-starting-style:transform-[translateY(150%)]",
        "[transition:transform_0.5s_cubic-bezier(0.22,1,0.36,1),opacity_0.5s,height_0.15s]",
        "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
      )}
    >
      <Toast.Content className="flex items-start gap-3 p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100">
        {item.type === "error" ? (
          <AlertCircle
            className="mt-0.5 size-5 shrink-0 text-destructive"
            aria-hidden
          />
        ) : (
          <CheckCircle2
            className="mt-0.5 size-5 shrink-0 text-(--status-delivered-fg)"
            aria-hidden
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Toast.Title className="text-sm font-semibold text-foreground" />
          {item.description ? (
            <Toast.Description className="text-sm text-muted-foreground" />
          ) : null}
        </div>
        <Toast.Close
          aria-label="Dismiss notification"
          className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ));
}

function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager} limit={3}>
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-50 mx-auto w-[calc(100vw-2rem)] sm:right-6 sm:bottom-6 sm:w-90">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

export { Toaster };
