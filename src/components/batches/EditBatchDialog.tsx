"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { fieldErrorProps, FormField } from "@/components/auth/auth-ui";
import { updateBatch, type Batch } from "@/lib/api";
import {
  getTodayInputValue,
  MAX_IMAGE_SIZE_BYTES,
  toDateInputValue,
  validateBatchForm,
  type BatchFormErrors,
} from "@/lib/batch-form";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { formatFileSize } from "@/lib/format";
import { useActiveCrops } from "@/lib/use-active-crops";

type EditBatchDialogProps = {
  batch: Batch;
  onClose: () => void;
  onUpdated: (batch: Batch) => void;
};

export default function EditBatchDialog({
  batch,
  onClose,
  onUpdated,
}: EditBatchDialogProps) {
  const { crops, error: cropsError, retry: retryCrops } = useActiveCrops();

  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);

  const [cropId, setCropId] = useState(batch.cropId ?? "");
  const [title, setTitle] = useState(batch.title);
  const [description, setDescription] = useState(batch.description ?? "");
  const [district, setDistrict] = useState(batch.district);
  const [harvestDate, setHarvestDate] = useState(() =>
    toDateInputValue(batch.harvestDate),
  );
  const [totalKg, setTotalKg] = useState(String(batch.totalKg));
  const [pricePerKg, setPricePerKg] = useState(String(batch.pricePerKg));
  const [minOrderKg, setMinOrderKg] = useState(
    batch.minOrderKg ? String(batch.minOrderKg) : "",
  );
  const [deliveryCharge, setDeliveryCharge] = useState(
    batch.deliveryCharge ? String(batch.deliveryCharge) : "",
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [errors, setErrors] = useState<BatchFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // Keep the batch's current crop selectable even if it is no longer active.
  const cropOptions = crops
    ? batch.cropId && !crops.some((crop) => crop._id === batch.cropId)
      ? [
          {
            _id: batch.cropId,
            name: batch.cropName,
            category: batch.category,
            isActive: false,
          },
          ...crops,
        ]
      : crops
    : null;
  const selectedCrop = cropOptions?.find((crop) => crop._id === cropId);

  function clearError(key: keyof BatchFormErrors) {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function resetImageInput() {
    setImageFile(null);
    setImagePreview(null);
    setFileInputKey((key) => key + 1);
    clearError("image");
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      resetImageInput();
      return;
    }
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Please upload an image file." }));
      resetImageInput();
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: "Image is too large. Maximum size is 5 MB.",
      }));
      resetImageInput();
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    clearError("image");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateBatchForm({
      cropId,
      title,
      description,
      district,
      harvestDate,
      totalKg,
      pricePerKg,
      minOrderKg,
      deliveryCharge,
      imageFile,
      imageRequired: false,
      soldKg,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const updated = await updateBatch(
        batch._id,
        {
          cropId,
          title: title.trim(),
          description: description.trim(),
          district,
          harvestDate: new Date(`${harvestDate}T00:00:00`).toISOString(),
          totalKg: Number(totalKg),
          pricePerKg: Number(pricePerKg),
          minOrderKg: Number(minOrderKg),
          deliveryCharge: Number(deliveryCharge),
        },
        imageFile,
      );
      toast.success({
        title: "Batch updated!",
        description: "Your harvest batch changes have been saved.",
      });
      onUpdated(updated);
    } catch (error) {
      toast.error({
        title: "Could not update batch",
        description:
          error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Harvest Batch</DialogTitle>
          <DialogDescription>
            Update your batch details. {soldKg} kg has already been sold and stays sold when you
            change the total.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="editCropId"
            label="Crop"
            error={cropsError ?? errors.cropId}
            hint={selectedCrop ? `Category: ${selectedCrop.category}` : undefined}
          >
            <Select
              {...fieldErrorProps("editCropId", cropsError ?? errors.cropId)}
              name="cropId"
              value={cropId}
              disabled={cropOptions === null}
              onChange={(event) => {
                setCropId(event.target.value);
                clearError("cropId");
              }}
            >
              <option value="" disabled>
                {cropOptions === null
                  ? "Loading crops..."
                  : cropsError
                    ? "Crops unavailable"
                    : "Select a crop"}
              </option>
              {(cropOptions ?? []).map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name}
                </option>
              ))}
            </Select>
            {cropsError ? (
              <button
                type="button"
                onClick={retryCrops}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Retry loading crops
              </button>
            ) : null}
          </FormField>

          <FormField id="editTitle" label="Title" error={errors.title}>
            <Input
              {...fieldErrorProps("editTitle", errors.title)}
              type="text"
              name="title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                clearError("title");
              }}
            />
          </FormField>

          <FormField id="editDescription" label="Description" error={errors.description}>
            <Textarea
              {...fieldErrorProps("editDescription", errors.description)}
              name="description"
              rows={3}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                clearError("description");
              }}
            />
          </FormField>

          <FormField
            id="editImage"
            label="Image"
            error={errors.image}
            hint={
              imageFile
                ? `New image: ${imageFile.name} · ${formatFileSize(imageFile.size)}`
                : "Upload a new image to replace the current one (optional)."
            }
          >
            {imagePreview ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="New selected harvest"
                  className="aspect-video w-full max-w-sm rounded-lg border border-border object-cover"
                />
                <button
                  type="button"
                  onClick={resetImageInput}
                  className="text-sm font-medium text-destructive underline-offset-4 hover:underline"
                >
                  Remove new image
                </button>
              </div>
            ) : batch.image ? (
              <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-lg border border-border">
                <Image
                  src={batch.image}
                  alt={batch.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 384px"
                  className="object-cover"
                />
              </div>
            ) : null}
            <Input
              key={fileInputKey}
              {...fieldErrorProps("editImage", errors.image)}
              type="file"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
              className="file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-primary"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="editDistrict" label="District" error={errors.district}>
              <Select
                {...fieldErrorProps("editDistrict", errors.district)}
                name="district"
                value={district}
                onChange={(event) => {
                  setDistrict(event.target.value);
                  clearError("district");
                }}
              >
                <option value="" disabled>
                  Select district
                </option>
                {BANGLADESH_DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField id="editHarvestDate" label="Harvest Date" error={errors.harvestDate}>
              <Input
                {...fieldErrorProps("editHarvestDate", errors.harvestDate)}
                type="date"
                name="harvestDate"
                min={getTodayInputValue()}
                value={harvestDate}
                onChange={(event) => {
                  setHarvestDate(event.target.value);
                  clearError("harvestDate");
                }}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="editTotalKg"
              label="Total Kg"
              error={errors.totalKg}
              hint={`Already sold: ${soldKg} kg — total can't be lower than that.`}
            >
              <Input
                {...fieldErrorProps("editTotalKg", errors.totalKg)}
                type="number"
                name="totalKg"
                inputMode="numeric"
                min={soldKg}
                step={1}
                value={totalKg}
                onChange={(event) => {
                  setTotalKg(event.target.value);
                  clearError("totalKg");
                }}
              />
            </FormField>

            <FormField id="editPricePerKg" label="Price per Kg (BDT)" error={errors.pricePerKg}>
              <Input
                {...fieldErrorProps("editPricePerKg", errors.pricePerKg)}
                type="number"
                name="pricePerKg"
                inputMode="decimal"
                min={0}
                step="any"
                value={pricePerKg}
                onChange={(event) => {
                  setPricePerKg(event.target.value);
                  clearError("pricePerKg");
                }}
              />
            </FormField>

            <FormField id="editMinOrderKg" label="Minimum Order (kg)" error={errors.minOrderKg}>
              <Input
                {...fieldErrorProps("editMinOrderKg", errors.minOrderKg)}
                type="number"
                name="minOrderKg"
                inputMode="numeric"
                min={1}
                step={1}
                value={minOrderKg}
                onChange={(event) => {
                  setMinOrderKg(event.target.value);
                  clearError("minOrderKg");
                }}
              />
            </FormField>

            <FormField
              id="editDeliveryCharge"
              label="Delivery Charge (BDT)"
              error={errors.deliveryCharge}
            >
              <Input
                {...fieldErrorProps("editDeliveryCharge", errors.deliveryCharge)}
                type="number"
                name="deliveryCharge"
                inputMode="decimal"
                min={0}
                step="any"
                value={deliveryCharge}
                onChange={(event) => {
                  setDeliveryCharge(event.target.value);
                  clearError("deliveryCharge");
                }}
              />
            </FormField>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="h-11 rounded-full px-5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || cropOptions === null}
              className="h-11 flex-1 rounded-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden /> Saving changes...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
