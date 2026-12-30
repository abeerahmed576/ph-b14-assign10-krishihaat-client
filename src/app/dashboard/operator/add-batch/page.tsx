"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { fieldErrorProps, FormField } from "@/components/auth/auth-ui";
import { useSession } from "@/lib/auth-client";
import { createBatch, getActiveCrops, type Crop } from "@/lib/api";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type BatchFormErrors = {
  cropId?: string;
  title?: string;
  description?: string;
  image?: string;
  district?: string;
  harvestDate?: string;
  totalKg?: string;
  pricePerKg?: string;
  minOrderKg?: string;
  deliveryCharge?: string;
};

function getTodayInputValue(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isFutureDateInput(value: string): boolean {
  if (!value) return false;
  const selected = new Date(`${value}T00:00:00`);
  if (Number.isNaN(selected.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selected.getTime() > today.getTime();
}

const MAX_IMAGE_SIZE_BYTES = 32 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AddBatchPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const isVerified = user?.isVerified === true;

  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [cropsError, setCropsError] = useState<string | null>(null);
  const [cropsRetryCount, setCropsRetryCount] = useState(0);

  const [cropId, setCropId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [district, setDistrict] = useState("");
  const [harvestDate, setHarvestDate] = useState("");
  const [totalKg, setTotalKg] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [minOrderKg, setMinOrderKg] = useState("");
  const [deliveryCharge, setDeliveryCharge] = useState("");
  const [errors, setErrors] = useState<BatchFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getActiveCrops(controller.signal)
      .then((fetched) => {
        setCrops(fetched);
        setCropsError(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setCropsError(
          error instanceof Error
            ? error.message
            : "Could not load crops. Please try again.",
        );
      });
    return () => controller.abort();
  }, [cropsRetryCount]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const selectedCrop = crops?.find((crop) => crop._id === cropId);

  function clearError(key: keyof BatchFormErrors) {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): BatchFormErrors {
    const nextErrors: BatchFormErrors = {};

    if (!cropId) nextErrors.cropId = "Please select a crop.";
    if (!title.trim()) nextErrors.title = "Title is required.";
    if (!description.trim())
      nextErrors.description = "Description is required.";
    if (!imageFile) {
      nextErrors.image = "Please upload a harvest image.";
    } else if (!imageFile.type.startsWith("image/")) {
      nextErrors.image = "Please upload an image file.";
    } else if (imageFile.size > MAX_IMAGE_SIZE_BYTES) {
      nextErrors.image = "Image is too large. Maximum size is 5 MB.";
    }
    if (!district) nextErrors.district = "Please select a district.";

    if (!harvestDate) {
      nextErrors.harvestDate = "Harvest date is required.";
    } else if (!isFutureDateInput(harvestDate)) {
      nextErrors.harvestDate = "Harvest date must be in the future.";
    }

    const totalKgValue = Number(totalKg);
    if (
      !totalKg.trim() ||
      !Number.isInteger(totalKgValue) ||
      totalKgValue <= 0
    ) {
      nextErrors.totalKg = "Enter total kg as a whole number greater than 0.";
    }

    const priceValue = Number(pricePerKg);
    if (!pricePerKg.trim() || !Number.isFinite(priceValue) || priceValue <= 0) {
      nextErrors.pricePerKg = "Enter a price per kg greater than 0.";
    }

    const minOrderValue = Number(minOrderKg);
    if (
      !minOrderKg.trim() ||
      !Number.isInteger(minOrderValue) ||
      minOrderValue <= 0
    ) {
      nextErrors.minOrderKg =
        "Enter minimum order as a whole number greater than 0.";
    } else if (Number.isInteger(totalKgValue) && minOrderValue > totalKgValue) {
      nextErrors.minOrderKg = "Minimum order cannot be more than total kg.";
    }

    const deliveryValue = Number(deliveryCharge);
    if (
      !deliveryCharge.trim() ||
      !Number.isFinite(deliveryValue) ||
      deliveryValue <= 0
    ) {
      nextErrors.deliveryCharge = "Enter a delivery charge greater than 0.";
    }

    return nextErrors;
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
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !imageFile) return;

    setIsSubmitting(true);
    try {
      await createBatch(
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
        title: "Batch created!",
        description: "Your harvest batch is now open for pre-orders.",
      });
      router.push("/dashboard/operator/my-batches");
      router.refresh();
    } catch (error) {
      toast.error({
        title: "Could not create batch",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight text-foreground">
        Add a Harvest Batch
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Create a new upcoming harvest for buyers to pre-order.
      </p>

      {!isVerified ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-12 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-(--status-pending-bg) text-(--status-pending-fg)">
            <AlertCircle className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Your account is waiting for admin verification
          </h3>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Your account is waiting for admin verification. You can create
            batches after you are verified. Please check back once an admin has
            verified your operator account.
          </p>
          <Link
            href="/dashboard/operator"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "mt-6 h-10 rounded-full px-5",
            )}
          >
            Back to Overview
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 space-y-5 rounded-lg border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField id="operatorName" label="Operator Name">
              <Input
                type="text"
                value={user?.name ?? ""}
                disabled
                readOnly
                aria-readonly
              />
            </FormField>
            <FormField id="operatorEmail" label="Operator Email">
              <Input
                type="email"
                value={user?.email ?? ""}
                disabled
                readOnly
                aria-readonly
              />
            </FormField>
            <FormField id="farmName" label="Farm / Group Name">
              <Input
                type="text"
                value={user?.farmName ?? ""}
                disabled
                readOnly
                aria-readonly
              />
            </FormField>
          </div>

          <FormField
            id="cropId"
            label="Crop"
            error={cropsError ?? errors.cropId}
            hint={
              selectedCrop
                ? `Category: ${selectedCrop.category}`
                : crops && crops.length === 0
                  ? "No active crops are available yet. Please contact the admin."
                  : undefined
            }
          >
            <Select
              {...fieldErrorProps("cropId", cropsError ?? errors.cropId)}
              name="cropId"
              value={cropId}
              disabled={
                crops === null || Boolean(cropsError) || crops.length === 0
              }
              onChange={(event) => {
                setCropId(event.target.value);
                clearError("cropId");
              }}
            >
              <option value="" disabled>
                {crops === null
                  ? "Loading crops..."
                  : cropsError
                    ? "Crops unavailable"
                    : "Select a crop"}
              </option>
              {(crops ?? []).map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name}
                </option>
              ))}
            </Select>
            {cropsError ? (
              <button
                type="button"
                onClick={() => setCropsRetryCount((count) => count + 1)}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Retry loading crops
              </button>
            ) : null}
          </FormField>

          <FormField id="title" label="Title" error={errors.title}>
            <Input
              {...fieldErrorProps("title", errors.title)}
              type="text"
              name="title"
              placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                clearError("title");
              }}
            />
          </FormField>

          <FormField
            id="description"
            label="Description"
            error={errors.description}
          >
            <Textarea
              {...fieldErrorProps("description", errors.description)}
              name="description"
              rows={4}
              placeholder="Tell buyers about your farm, quality and packing..."
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                clearError("description");
              }}
            />
          </FormField>

          <FormField
            id="image"
            label="Upload Image"
            error={errors.image}
            hint={
              imageFile
                ? `${imageFile.name} · ${formatFileSize(imageFile.size)}`
                : "PNG, JPG or WebP up to 5 MB."
            }
          >
            <Input
              key={fileInputKey}
              {...fieldErrorProps("image", errors.image)}
              type="file"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
              className="file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-primary"
            />
            {imagePreview ? (
              <div className="mt-2 space-y-2">
                {/* Blob preview URL — next/image cannot optimize object URLs. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Selected harvest"
                  className="aspect-video w-full max-w-sm rounded-lg border border-border object-cover"
                />
                <button
                  type="button"
                  onClick={resetImageInput}
                  className="text-sm font-medium text-destructive underline-offset-4 hover:underline"
                >
                  Remove image
                </button>
              </div>
            ) : null}
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="district" label="District" error={errors.district}>
              <Select
                {...fieldErrorProps("district", errors.district)}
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

            <FormField
              id="harvestDate"
              label="Harvest Date"
              error={errors.harvestDate}
            >
              <Input
                {...fieldErrorProps("harvestDate", errors.harvestDate)}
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
            <FormField id="totalKg" label="Total Kg" error={errors.totalKg}>
              <Input
                {...fieldErrorProps("totalKg", errors.totalKg)}
                type="number"
                name="totalKg"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder="2000"
                value={totalKg}
                onChange={(event) => {
                  setTotalKg(event.target.value);
                  clearError("totalKg");
                }}
              />
            </FormField>

            <FormField
              id="pricePerKg"
              label="Price per Kg (BDT)"
              error={errors.pricePerKg}
            >
              <Input
                {...fieldErrorProps("pricePerKg", errors.pricePerKg)}
                type="number"
                name="pricePerKg"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder="120"
                value={pricePerKg}
                onChange={(event) => {
                  setPricePerKg(event.target.value);
                  clearError("pricePerKg");
                }}
              />
            </FormField>

            <FormField
              id="minOrderKg"
              label="Minimum Order (kg)"
              error={errors.minOrderKg}
            >
              <Input
                {...fieldErrorProps("minOrderKg", errors.minOrderKg)}
                type="number"
                name="minOrderKg"
                inputMode="numeric"
                min={1}
                step={1}
                placeholder="5"
                value={minOrderKg}
                onChange={(event) => {
                  setMinOrderKg(event.target.value);
                  clearError("minOrderKg");
                }}
              />
            </FormField>

            <FormField
              id="deliveryCharge"
              label="Delivery Charge (BDT)"
              error={errors.deliveryCharge}
            >
              <Input
                {...fieldErrorProps("deliveryCharge", errors.deliveryCharge)}
                type="number"
                name="deliveryCharge"
                inputMode="decimal"
                min={0}
                step="any"
                placeholder="60"
                value={deliveryCharge}
                onChange={(event) => {
                  setDeliveryCharge(event.target.value);
                  clearError("deliveryCharge");
                }}
              />
            </FormField>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/dashboard/operator/my-batches"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 rounded-full px-5",
              )}
            >
              Cancel
            </Link>
            <Button
              type="submit"
              disabled={isSubmitting || crops === null || Boolean(cropsError)}
              className="h-11 flex-1 rounded-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden /> Creating
                  batch...
                </>
              ) : (
                "Create Batch"
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
