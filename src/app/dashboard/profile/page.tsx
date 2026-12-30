"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { fieldErrorProps, FormField } from "@/components/auth/auth-ui";
import { authClient, useSession } from "@/lib/auth-client";
import { updateUserProfile } from "@/lib/api";
import { getInitials, getRole } from "@/lib/auth-utils";
import { MAX_IMAGE_SIZE_BYTES } from "@/lib/batch-form";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { formatFileSize } from "@/lib/format";

type ProfileFormErrors = {
  name?: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  image?: string;
};

const ROLE_LABEL: Record<string, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export default function ProfilePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const role = getRole(user);
  const isOperator = role === "operator";

  const [currentImage, setCurrentImage] = useState<string | null>(user?.image ?? null);
  const [initialName, setInitialName] = useState(user?.name ?? "");
  const [initialPhone, setInitialPhone] = useState(user?.phone ?? "");
  const [initialDistrict, setInitialDistrict] = useState(user?.district ?? "");
  const [initialAddress, setInitialAddress] = useState(user?.address ?? "");
  const [initialFarmName, setInitialFarmName] = useState(user?.farmName ?? "");

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [farmName, setFarmName] = useState(user?.farmName ?? "");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  function clearError(key: keyof ProfileFormErrors) {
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

  function handleReset() {
    setName(initialName);
    setPhone(initialPhone);
    setDistrict(initialDistrict);
    setAddress(initialAddress);
    setFarmName(initialFarmName);
    setErrors({});
    resetImageInput();
  }

  function validate(): ProfileFormErrors {
    const nextErrors: ProfileFormErrors = {};

    if (!name.trim()) nextErrors.name = "Full name is required.";

    if (!phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (phone.replace(/\D/g, "").length < 7) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!district) nextErrors.district = "Please select your district.";
    if (!address.trim()) nextErrors.address = "Address is required.";
    if (isOperator && !farmName.trim()) {
      nextErrors.farmName = "Farm / group name is required.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const updated = await updateUserProfile(
        {
          name: name.trim(),
          phone: phone.trim(),
          district,
          address: address.trim(),
          farmName: isOperator ? farmName.trim() : undefined,
        },
        imageFile,
      );

      setInitialName(updated.name);
      setInitialPhone(updated.phone ?? phone.trim());
      setInitialDistrict(updated.district ?? district);
      setInitialAddress(updated.address ?? address.trim());
      setInitialFarmName(updated.farmName ?? farmName);
      if (updated.image) setCurrentImage(updated.image);
      resetImageInput();

      // Refresh the BetterAuth session so the navbar/top bar show the new
      // name and photo immediately, without logging out.
      try {
        await authClient.updateUser({
          name: updated.name,
          ...(updated.image ? { image: updated.image } : {}),
        });
      } catch {
        // Profile is already saved server-side; session refresh is best-effort.
      }
      try {
        await authClient.getSession({ query: { disableCookieCache: true } });
      } catch {
        // Ignore — router.refresh() below re-renders with fresh session data.
      }

      toast.success({
        title: "Profile updated!",
        description: "Your profile changes have been saved.",
      });
      router.refresh();
    } catch (error) {
      toast.error({
        title: "Could not update profile",
        description:
          error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h2 className="text-2xl font-bold tracking-tight text-foreground">Profile</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Update your name, photo and contact details.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 space-y-5 rounded-lg border border-border bg-card p-5 shadow-sm sm:p-6"
      >
        <FormField
          id="profileImage"
          label="Profile Photo"
          error={errors.image}
          hint={
            imageFile
              ? `New photo: ${imageFile.name} · ${formatFileSize(imageFile.size)}`
              : "Upload a new photo (optional)."
          }
        >
          <div className="space-y-3">
            {imagePreview ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="New profile photo"
                  className="size-28 rounded-full border border-border object-cover"
                />
                <button
                  type="button"
                  onClick={resetImageInput}
                  className="text-sm font-medium text-destructive underline-offset-4 hover:underline"
                >
                  Remove new photo
                </button>
              </div>
            ) : currentImage ? (
              <Image
                src={currentImage}
                alt={user?.name ?? "Profile photo"}
                width={112}
                height={112}
                className="size-28 rounded-full border border-border object-cover"
              />
            ) : (
              <span className="grid size-28 place-items-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground">
                {getInitials(user?.name, user?.email)}
              </span>
            )}
            <Input
              key={fileInputKey}
              {...fieldErrorProps("profileImage", errors.image)}
              type="file"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
              className="max-w-sm file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-primary"
            />
          </div>
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="profileName" label="Full Name" error={errors.name}>
            <Input
              {...fieldErrorProps("profileName", errors.name)}
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Enter your full name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
              }}
            />
          </FormField>

          <FormField id="profilePhone" label="Phone" error={errors.phone}>
            <Input
              {...fieldErrorProps("profilePhone", errors.phone)}
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clearError("phone");
              }}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="profileEmail" label="Email">
            <Input type="email" value={user?.email ?? ""} disabled readOnly aria-readonly />
          </FormField>

          <FormField id="profileRole" label="Role">
            <Input value={ROLE_LABEL[role] ?? role} disabled readOnly aria-readonly />
          </FormField>
        </div>

        {isOperator ? (
          <FormField id="profileFarmName" label="Farm / Group Name" error={errors.farmName}>
            <Input
              {...fieldErrorProps("profileFarmName", errors.farmName)}
              type="text"
              name="farmName"
              autoComplete="organization"
              placeholder="e.g. Barind Mango Growers"
              value={farmName}
              onChange={(event) => {
                setFarmName(event.target.value);
                clearError("farmName");
              }}
            />
          </FormField>
        ) : null}

        <FormField id="profileDistrict" label="District" error={errors.district}>
          <Select
            {...fieldErrorProps("profileDistrict", errors.district)}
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

        <FormField id="profileAddress" label="Address" error={errors.address}>
          <Textarea
            {...fieldErrorProps("profileAddress", errors.address)}
            name="address"
            rows={3}
            autoComplete="street-address"
            placeholder={
              isOperator
                ? "Your farm address..."
                : "Your delivery address (house, road, area)..."
            }
            value={address}
            onChange={(event) => {
              setAddress(event.target.value);
              clearError("address");
            }}
          />
        </FormField>

        <div className="flex flex-wrap gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={handleReset}
            className="h-11 rounded-full px-5"
          >
            Reset
          </Button>
          <Button type="submit" disabled={isSubmitting} className="h-11 flex-1 rounded-full">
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
    </div>
  );
}
