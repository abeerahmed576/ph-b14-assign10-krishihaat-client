"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  CirclePlus,
  Loader2,
  Pencil,
  Power,
  Sprout,
  Trash2,
} from "lucide-react";
import CropFormDialog from "@/components/admin/CropFormDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { deleteCrop, getAdminCrops, setCropActive, type Crop } from "@/lib/api";

type FormDialogState = { crop: Crop | null } | null;

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [formDialog, setFormDialog] = useState<FormDialogState>(null);
  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);
  const [isDeleteBusy, setIsDeleteBusy] = useState(false);
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getAdminCrops(controller.signal)
      .then((fetched) => {
        setCrops(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Could not load crops. Please try again.",
        );
      });
    return () => controller.abort();
  }, [retryCount]);

  function handleSaved(saved: Crop, isNew: boolean) {
    setCrops((prev) => {
      if (!prev) return prev;
      if (isNew) {
        return [...prev, saved].sort((a, b) => a.name.localeCompare(b.name));
      }
      return prev.map((crop) => (crop._id === saved._id ? saved : crop));
    });
    setFormDialog(null);
  }

  async function handleToggleStatus(crop: Crop) {
    const nextActive = crop.isActive !== true;
    setStatusBusyId(crop._id);
    try {
      const updated = await setCropActive(crop._id, nextActive);
      setCrops((prev) =>
        prev
          ? prev.map((item) => (item._id === updated._id ? updated : item))
          : prev,
      );
      toast.success({
        title: nextActive ? "Crop activated" : "Crop deactivated",
        description: nextActive
          ? `${updated.name} can now be used for new batches.`
          : `${updated.name} can no longer be used for new batches.`,
      });
    } catch (error) {
      toast.error({
        title: "Could not update crop status",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setStatusBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleteBusy(true);
    try {
      await deleteCrop(deleteTarget._id);
      setCrops((prev) =>
        prev ? prev.filter((crop) => crop._id !== deleteTarget._id) : prev,
      );
      toast.success({
        title: "Crop deleted",
        description: `${deleteTarget.name} has been deleted.`,
      });
      setDeleteTarget(null);
    } catch (error) {
      toast.error({
        title: "Could not delete crop",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
      setDeleteTarget(null);
    } finally {
      setIsDeleteBusy(false);
    }
  }

  function renderCropImage(crop: Crop) {
    return (
      <div className="relative aspect-16/10 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
        {crop.image ? (
          <Image
            src={crop.image}
            alt={crop.name}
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
    );
  }

  function renderActions(crop: Crop) {
    const isBusy = statusBusyId === crop._id;
    const isActive = crop.isActive === true;

    return (
      <>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setFormDialog({ crop })}
          className="h-8 rounded-full px-3"
        >
          <Pencil className="size-3.5" aria-hidden /> Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy}
          onClick={() => handleToggleStatus(crop)}
          className="h-8 rounded-full px-3"
        >
          {isBusy ? <Loader2 className="animate-spin" aria-hidden /> : null}
          <Power className="size-3.5" aria-hidden />
          {isActive ? "Deactivate" : "Activate"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Delete ${crop.name}`}
          onClick={() => setDeleteTarget(crop)}
          className="h-8 rounded-full px-3 text-destructive hover:text-destructive"
        >
          <Trash2 className="size-3.5" aria-hidden /> Delete
        </Button>
      </>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Manage Crops
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The master crop list operators create harvest batches from.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setFormDialog({ crop: null })}
          className="h-10 rounded-full px-5"
        >
          <CirclePlus className="size-4" aria-hidden /> Add Crop
        </Button>
      </div>

      {!crops && !errorMessage ? (
        <div className="mt-6 space-y-3" aria-label="Loading crops">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            Couldn&apos;t load crops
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
      ) : crops && crops.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <Sprout className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            No crops yet
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Add your first crop so verified operators can start creating harvest
            batches.
          </p>
          <Button
            type="button"
            className="mt-5 h-10 rounded-full px-5"
            onClick={() => setFormDialog({ crop: null })}
          >
            <CirclePlus className="size-4" aria-hidden /> Add a Crop
          </Button>
        </div>
      ) : crops ? (
        <>
          <div className="mt-6 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3">
                    Crop
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Season
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {crops.map((crop) => (
                  <tr
                    key={crop._id}
                    className="align-middle transition-colors hover:bg-muted/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {renderCropImage(crop)}
                        <span className="font-medium text-foreground">
                          {crop.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {crop.category}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {crop.season || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={crop.isActive === false ? "inactive" : "active"}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {renderActions(crop)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-4 md:hidden">
            {crops.map((crop) => (
              <article
                key={crop._id}
                className="flex gap-3 rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                {renderCropImage(crop)}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground">
                        {crop.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {crop.category}
                        {crop.season ? ` · ${crop.season}` : ""}
                      </p>
                    </div>
                    <StatusBadge
                      status={crop.isActive === false ? "inactive" : "active"}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {renderActions(crop)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : null}

      {formDialog ? (
        <CropFormDialog
          key={formDialog.crop?._id ?? "new-crop"}
          crop={formDialog.crop}
          onClose={() => setFormDialog(null)}
          onSaved={handleSaved}
        />
      ) : null}

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleteBusy) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete crop?</DialogTitle>
            <DialogDescription>
              “{deleteTarget?.name}” will be permanently deleted. This cannot be
              undone. Crops used by harvest batches can&apos;t be deleted —
              deactivate them instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isDeleteBusy}
              onClick={() => setDeleteTarget(null)}
              className="h-10 rounded-full px-5"
            >
              Keep Crop
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleteBusy}
              onClick={handleDelete}
              className="h-10 rounded-full px-5"
            >
              {isDeleteBusy ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden /> Deleting...
                </>
              ) : (
                "Delete Crop"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
