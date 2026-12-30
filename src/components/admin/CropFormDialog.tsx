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
import { createCrop, updateCrop, type Crop } from "@/lib/api";
import { MAX_IMAGE_SIZE_BYTES } from "@/lib/batch-form";
import { CROP_CATEGORIES } from "@/lib/constants";
import { formatFileSize } from "@/lib/format";

type CropFormErrors = {
  name?: string;
  category?: string;
  image?: string;
  season?: string;
  description?: string;
};

type CropFormDialogProps = {
  /** Null means "add a new crop"; a crop means "edit this crop". */
  crop: Crop | null;
  onClose: () => void;
  onSaved: (crop: Crop, isNew: boolean) => void;
};

export default function CropFormDialog({
  crop,
  onClose,
  onSaved,
}: CropFormDialogProps) {
  const isEditing = crop !== null;

  const [name, setName] = useState(crop?.name ?? "");
  const [category, setCategory] = useState(crop?.category ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [season, setSeason] = useState(crop?.season ?? "");
  const [description, setDescription] = useState(crop?.description ?? "");
  const [status, setStatus] = useState<"active" | "inactive">(
    crop && crop.isActive === false ? "inactive" : "active",
  );
  const [errors, setErrors] = useState<CropFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  function clearError(key: keyof CropFormErrors) {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): CropFormErrors {
    const nextErrors: CropFormErrors = {};
    if (!name.trim()) nextErrors.name = "Crop name is required.";
    if (!category) nextErrors.category = "Please select a category.";
    if (!imageFile) {
      if (!isEditing) nextErrors.image = "Please upload a crop image.";
    } else if (!imageFile.type.startsWith("image/")) {
      nextErrors.image = "Please upload an image file.";
    } else if (imageFile.size > MAX_IMAGE_SIZE_BYTES) {
      nextErrors.image = "Image is too large. Maximum size is 5 MB.";
    }
    if (!season.trim()) nextErrors.season = "Season is required.";
    if (!description.trim()) nextErrors.description = "Description is required.";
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
    if (Object.keys(nextErrors).length > 0 || (!isEditing && !imageFile)) return;

    const payload = {
      name: name.trim(),
      category,
      season: season.trim(),
      description: description.trim(),
      isActive: status === "active",
    };

    setIsSubmitting(true);
    try {
      const saved = isEditing
        ? await updateCrop(crop._id, payload, imageFile)
        : await createCrop(payload, imageFile!);
      toast.success({
        title: isEditing ? "Crop updated!" : "Crop created!",
        description: isEditing
          ? `${saved.name} has been updated.`
          : `${saved.name} has been added to the crop list.`,
      });
      onSaved(saved, !isEditing);
    } catch (error) {
      toast.error({
        title: isEditing ? "Could not update crop" : "Could not create crop",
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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Crop" : "Add a Crop"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update this crop's details and status."
              : "Add a new crop that verified operators can create batches from."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField id="cropName" label="Crop Name" error={errors.name}>
            <Input
              {...fieldErrorProps("cropName", errors.name)}
              type="text"
              name="name"
              placeholder="e.g. Himsagar Mango"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
              }}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="cropCategory" label="Category" error={errors.category}>
              <Select
                {...fieldErrorProps("cropCategory", errors.category)}
                name="category"
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  clearError("category");
                }}
              >
                <option value="" disabled>
                  Select category
                </option>
                {CROP_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField id="cropSeason" label="Season" error={errors.season}>
              <Input
                {...fieldErrorProps("cropSeason", errors.season)}
                type="text"
                name="season"
                placeholder="e.g. May to July"
                value={season}
                onChange={(event) => {
                  setSeason(event.target.value);
                  clearError("season");
                }}
              />
            </FormField>
          </div>

          <FormField
            id="cropImage"
            label={isEditing ? "Image" : "Upload Image"}
            error={errors.image}
            hint={
              imageFile
                ? `New image: ${imageFile.name} · ${formatFileSize(imageFile.size)}`
                : isEditing
                  ? "Upload a new image to replace the current one (optional)."
                  : "PNG, JPG or WebP up to 5 MB."
            }
          >
            {imagePreview ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="New selected crop"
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
            ) : isEditing && crop.image ? (
              <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-lg border border-border">
                <Image
                  src={crop.image}
                  alt={crop.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 384px"
                  className="object-cover"
                />
              </div>
            ) : null}
            <Input
              key={fileInputKey}
              {...fieldErrorProps("cropImage", errors.image)}
              type="file"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
              className="file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-primary"
            />
          </FormField>

          <FormField id="cropDescription" label="Description" error={errors.description}>
            <Textarea
              {...fieldErrorProps("cropDescription", errors.description)}
              name="description"
              rows={3}
              placeholder="Short description of this crop..."
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                clearError("description");
              }}
            />
          </FormField>

          <FormField id="cropStatus" label="Status">
            <Select
              id="cropStatus"
              name="status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value === "inactive" ? "inactive" : "active")
              }
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </FormField>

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
            <Button type="submit" disabled={isSubmitting} className="h-11 flex-1 rounded-full">
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden />{" "}
                  {isEditing ? "Saving changes..." : "Creating crop..."}
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Crop"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
