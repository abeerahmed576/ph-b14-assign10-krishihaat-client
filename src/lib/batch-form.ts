export type BatchFormErrors = {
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

export type BatchFormValues = {
  cropId: string;
  title: string;
  description: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
  imageFile: File | null;
  imageRequired: boolean;
  /** Kg already sold — new total cannot go below this (edit flow). */
  soldKg?: number;
};

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function pad2(value: number): string {
  return `${value}`.padStart(2, "0");
}

export function getTodayInputValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/** Converts any date value to a local yyyy-mm-dd input value. */
export function toDateInputValue(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function isFutureDateInput(value: string): boolean {
  if (!value) return false;
  const selected = new Date(`${value}T00:00:00`);
  if (Number.isNaN(selected.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selected.getTime() > today.getTime();
}

export function validateBatchForm(values: BatchFormValues): BatchFormErrors {
  const nextErrors: BatchFormErrors = {};

  if (!values.cropId) nextErrors.cropId = "Please select a crop.";
  if (!values.title.trim()) nextErrors.title = "Title is required.";
  if (!values.description.trim())
    nextErrors.description = "Description is required.";

  if (!values.imageFile) {
    if (values.imageRequired) {
      nextErrors.image = "Please upload a harvest image.";
    }
  } else if (!values.imageFile.type.startsWith("image/")) {
    nextErrors.image = "Please upload an image file.";
  } else if (values.imageFile.size > MAX_IMAGE_SIZE_BYTES) {
    nextErrors.image = "Image is too large. Maximum size is 5 MB.";
  }

  if (!values.district) nextErrors.district = "Please select a district.";

  if (!values.harvestDate) {
    nextErrors.harvestDate = "Harvest date is required.";
  } else if (!isFutureDateInput(values.harvestDate)) {
    nextErrors.harvestDate = "Harvest date must be in the future.";
  }

  const totalKgValue = Number(values.totalKg);
  if (
    !values.totalKg.trim() ||
    !Number.isInteger(totalKgValue) ||
    totalKgValue <= 0
  ) {
    nextErrors.totalKg = "Enter total kg as a whole number greater than 0.";
  } else if (values.soldKg !== undefined && totalKgValue < values.soldKg) {
    nextErrors.totalKg = `Total kg cannot be less than ${values.soldKg} kg already sold.`;
  }

  const priceValue = Number(values.pricePerKg);
  if (!values.pricePerKg.trim() || !Number.isFinite(priceValue) || priceValue <= 0) {
    nextErrors.pricePerKg = "Enter a price per kg greater than 0.";
  }

  const minOrderValue = Number(values.minOrderKg);
  if (
    !values.minOrderKg.trim() ||
    !Number.isInteger(minOrderValue) ||
    minOrderValue <= 0
  ) {
    nextErrors.minOrderKg =
      "Enter minimum order as a whole number greater than 0.";
  } else if (Number.isInteger(totalKgValue) && minOrderValue > totalKgValue) {
    nextErrors.minOrderKg = "Minimum order cannot be more than total kg.";
  }

  const deliveryValue = Number(values.deliveryCharge);
  if (
    !values.deliveryCharge.trim() ||
    !Number.isFinite(deliveryValue) ||
    deliveryValue <= 0
  ) {
    nextErrors.deliveryCharge = "Enter a delivery charge greater than 0.";
  }

  return nextErrors;
}
