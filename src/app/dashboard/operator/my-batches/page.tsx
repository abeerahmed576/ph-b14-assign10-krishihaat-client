"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CirclePlus,
  Ellipsis,
  ExternalLink,
  Loader2,
  Pencil,
  Sprout,
  Trash2,
} from "lucide-react";
import EditBatchDialog from "@/components/batches/EditBatchDialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import {
  deleteBatch,
  getMyBatches,
  updateBatchStatus,
  type Batch,
} from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type ConfirmTarget =
  | { kind: "delete"; batch: Batch }
  | { kind: "cancel"; batch: Batch };

function soldKg(batch: Batch): number {
  return Math.max(0, batch.totalKg - batch.availableKg);
}

export default function MyBatchesPage() {
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(
    null,
  );
  const [isConfirmBusy, setIsConfirmBusy] = useState(false);
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getMyBatches(controller.signal)
      .then((fetched) => {
        setBatches(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load your batches. Please try again.",
        );
      });
    return () => controller.abort();
  }, [retryCount]);

  function replaceBatch(updated: Batch) {
    setBatches((prev) =>
      prev
        ? prev.map((batch) => (batch._id === updated._id ? updated : batch))
        : prev,
    );
  }

  async function handleStatusChange(
    batch: Batch,
    target: "dispatched" | "delivered",
  ) {
    setStatusBusyId(batch._id);
    try {
      const updated = await updateBatchStatus(batch._id, target);
      replaceBatch(updated);
      toast.success({
        title:
          target === "dispatched" ? "Batch dispatched!" : "Batch delivered!",
        description:
          target === "dispatched"
            ? "All confirmed orders for this batch are now dispatched."
            : "All dispatched orders for this batch are now delivered.",
      });
    } catch (error) {
      toast.error({
        title: "Could not update batch status",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setStatusBusyId(null);
    }
  }

  async function handleConfirm() {
    if (!confirmTarget) return;
    setIsConfirmBusy(true);
    try {
      if (confirmTarget.kind === "delete") {
        await deleteBatch(confirmTarget.batch._id);
        setBatches((prev) =>
          prev
            ? prev.filter((batch) => batch._id !== confirmTarget.batch._id)
            : prev,
        );
        toast.success({
          title: "Batch deleted",
          description: "Your harvest batch has been deleted.",
        });
      } else {
        const updated = await updateBatchStatus(
          confirmTarget.batch._id,
          "cancelled",
        );
        replaceBatch(updated);
        toast.success({
          title: "Batch cancelled",
          description: "Paid orders for this batch are now Refund Pending.",
        });
      }
      setConfirmTarget(null);
    } catch (error) {
      toast.error({
        title:
          confirmTarget.kind === "delete"
            ? "Could not delete batch"
            : "Could not cancel batch",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setIsConfirmBusy(false);
    }
  }

  function renderActions(batch: Batch) {
    const isBusy = statusBusyId === batch._id;
    const canEdit = batch.status === "open";
    const canDelete = soldKg(batch) <= 0;

    return (
      <>
        <Link
          href={`/dashboard/operator/my-batches/${batch._id}`}
          title="View Orders"
          aria-label={`View orders for ${batch.title}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "size-8 rounded-full p-0",
          )}
        >
          <ExternalLink className="size-4" aria-hidden />
        </Link>

        {batch.status === "open" ? (
          <>
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() => handleStatusChange(batch, "dispatched")}
              className="h-8 rounded-full px-3"
            >
              {isBusy ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Mark Dispatched
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isBusy}
              onClick={() => setConfirmTarget({ kind: "cancel", batch })}
              className="h-8 rounded-full px-3 text-destructive hover:text-destructive"
            >
              Cancel Batch
            </Button>
          </>
        ) : null}

        {batch.status === "dispatched" ? (
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => handleStatusChange(batch, "delivered")}
            className="h-8 rounded-full px-3"
          >
            {isBusy ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Mark Delivered
          </Button>
        ) : null}

        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`More actions for ${batch.title}`}
            title="More actions"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "size-8 rounded-full p-0",
            )}
          >
            <Ellipsis className="size-4" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              disabled={!canEdit}
              title={canEdit ? undefined : "Only open batches can be edited"}
              onClick={() => setEditingBatch(batch)}
            >
              <Pencil className="size-4" aria-hidden /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={!canDelete}
              title={
                canDelete
                  ? undefined
                  : "Batches with confirmed orders can't be deleted"
              }
              onClick={() => setConfirmTarget({ kind: "delete", batch })}
            >
              <Trash2 className="size-4" aria-hidden /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>
    );
  }

  function renderStatus(batch: Batch) {
    return (
      <div className="flex flex-col items-start gap-1 md:items-end">
        <StatusBadge status={batch.status} />
        {batch.status === "open" && batch.availableKg <= 0 ? (
          <StatusBadge status="soldout" />
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            My Batches
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your harvest batches, orders and delivery status.
          </p>
        </div>
        <Link
          href="/dashboard/operator/add-batch"
          className={cn(buttonVariants(), "h-10 rounded-full px-5")}
        >
          <CirclePlus className="size-4" aria-hidden /> Add a Batch
        </Link>
      </div>

      {!batches && !errorMessage ? (
        <div className="mt-6 space-y-3" aria-label="Loading your batches">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            Couldn&apos;t load your batches
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {errorMessage}
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-5 h-10 rounded-full px-5"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>
      ) : batches && batches.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <Sprout className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            No harvest batches yet
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            You haven&apos;t created any harvest batches. Add your first batch
            to start receiving pre-orders.
          </p>
          <Link
            href="/dashboard/operator/add-batch"
            className={cn(buttonVariants(), "mt-5 h-10 rounded-full px-5")}
          >
            <CirclePlus className="size-4" aria-hidden /> Add a Batch
          </Link>
        </div>
      ) : batches ? (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3">
                    Batch
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Crop
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Harvest Date
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Sold / Total
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Price
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {batches.map((batch) => (
                  <tr
                    key={batch._id}
                    className="align-middle transition-colors hover:bg-muted/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative aspect-16/10 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {batch.image ? (
                            <Image
                              src={batch.image}
                              alt={batch.title}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="grid h-full place-items-center text-muted-foreground">
                              <Sprout className="size-5" aria-hidden />
                            </div>
                          )}
                        </div>
                        <span className="line-clamp-2 max-w-52 font-medium text-foreground">
                          {batch.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">
                        {batch.cropName}
                      </span>
                      {batch.category ? (
                        <span className="block text-xs text-muted-foreground">
                          {batch.category}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {formatDate(batch.harvestDate)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {soldKg(batch)} / {batch.totalKg} kg
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-foreground">
                      {formatBDT(batch.pricePerKg)}/kg
                    </td>
                    <td className="px-4 py-3">{renderStatus(batch)}</td>
                    <td className="px-4 py-3">
                      <div className="flex w-full flex-wrap items-center justify-end gap-1.5">
                        {renderActions(batch)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-4 md:hidden">
            {batches.map((batch) => (
              <article
                key={batch._id}
                className="rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="relative aspect-16/10 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {batch.image ? (
                      <Image
                        src={batch.image}
                        alt={batch.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-muted-foreground">
                        <Sprout className="size-5" aria-hidden />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 font-semibold text-foreground">
                      {batch.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {batch.cropName}
                      {batch.category ? ` · ${batch.category}` : ""}
                    </p>
                    <div className="mt-2">{renderStatus(batch)}</div>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Harvest</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatDate(batch.harvestDate)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">
                      Sold / Total
                    </dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {soldKg(batch)} / {batch.totalKg} kg
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Price</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatBDT(batch.pricePerKg)}/kg
                    </dd>
                  </div>
                </dl>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {renderActions(batch)}
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {editingBatch ? (
        <EditBatchDialog
          key={editingBatch._id}
          batch={editingBatch}
          onClose={() => setEditingBatch(null)}
          onUpdated={(updated) => {
            replaceBatch(updated);
            setEditingBatch(null);
          }}
        />
      ) : null}

      <Dialog
        open={confirmTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isConfirmBusy) setConfirmTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {confirmTarget?.kind === "delete"
                ? "Delete harvest batch?"
                : "Cancel harvest batch?"}
            </DialogTitle>
            <DialogDescription>
              {confirmTarget?.kind === "delete"
                ? `“${confirmTarget?.batch.title}” will be permanently deleted. This cannot be undone.`
                : `“${confirmTarget?.batch.title}” will be cancelled. All paid orders for this batch will become Refund Pending. This cannot be undone.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isConfirmBusy}
              onClick={() => setConfirmTarget(null)}
              className="h-10 rounded-full px-5"
            >
              Keep Batch
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isConfirmBusy}
              onClick={handleConfirm}
              className="h-10 rounded-full px-5"
            >
              {isConfirmBusy ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden />{" "}
                  {confirmTarget?.kind === "delete"
                    ? "Deleting..."
                    : "Cancelling..."}
                </>
              ) : confirmTarget?.kind === "delete" ? (
                "Delete Batch"
              ) : (
                "Cancel Batch"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
