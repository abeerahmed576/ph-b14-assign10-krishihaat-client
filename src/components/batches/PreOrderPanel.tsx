"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import {
  fieldErrorProps,
  FormField,
} from "@/components/auth/auth-ui";
import { useSession } from "@/lib/auth-client";
import { createPreorder, type Batch } from "@/lib/api";
import { getRole } from "@/lib/auth-utils";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { formatBDT, isPastDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type PreorderErrors = {
  phone?: string;
  district?: string;
  address?: string;
  quantity?: string;
};

const textareaClassName =
  "flex w-full min-w-0 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

export default function PreOrderPanel({ batch }: { batch: Batch }) {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = getRole(user);

  const [showForm, setShowForm] = useState(false);
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState("");
  const [errors, setErrors] = useState<PreorderErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSoldOut = batch.availableKg <= 0;
  const minOrderKg = batch.minOrderKg ?? 1;
  const deliveryCharge = batch.deliveryCharge ?? 0;

  const unavailableReason = isSoldOut
    ? "This batch is sold out — all of its harvest has been pre-ordered."
    : batch.status !== "open"
      ? "This batch is no longer open for pre-orders."
      : isPastDate(batch.harvestDate)
        ? "The harvest date for this batch has passed."
        : null;

  const quantityNumber = quantity.trim() === "" ? NaN : Number(quantity);
  const summaryQuantity =
    Number.isFinite(quantityNumber) && quantityNumber > 0 ? quantityNumber : 0;
  const subtotal = summaryQuantity * batch.pricePerKg;
  const total = subtotal + deliveryCharge;

  function clearError(key: keyof PreorderErrors) {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): PreorderErrors {
    const nextErrors: PreorderErrors = {};

    if (!phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (phone.replace(/\D/g, "").length < 7) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!district) {
      nextErrors.district = "Please select your delivery district.";
    }

    if (!address.trim()) {
      nextErrors.address = "Delivery address is required.";
    }

    if (!quantity.trim()) {
      nextErrors.quantity = "Quantity is required.";
    } else if (!Number.isInteger(quantityNumber)) {
      nextErrors.quantity = "Quantity must be a whole number.";
    } else if (quantityNumber < minOrderKg) {
      nextErrors.quantity = `Minimum order is ${minOrderKg} kg.`;
    } else if (quantityNumber > batch.availableKg) {
      nextErrors.quantity = `Only ${batch.availableKg} kg is available.`;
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
      const { url } = await createPreorder({
        batchId: batch._id,
        quantityKg: quantityNumber,
        buyerPhone: phone.trim(),
        deliveryDistrict: district,
        deliveryAddress: address.trim(),
      });
      window.location.href = url;
    } catch (error) {
      toast.error({
        title: "Could not start pre-order",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-6 border-t border-border pt-5">
      {isPending ? (
        <Button disabled className="h-11 w-full rounded-full">
          <Loader2 className="animate-spin" aria-hidden /> Checking your session...
        </Button>
      ) : !user ? (
        <>
          <Link
            href={`/login?redirectTo=${encodeURIComponent(`/batches/${batch._id}`)}`}
            className={cn(buttonVariants(), "h-11 w-full rounded-full")}
          >
            Pre-order Now
          </Link>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Log in as a buyer to place a pre-order.
          </p>
        </>
      ) : role !== "user" ? (
        <>
          <Button disabled className="h-11 w-full rounded-full">
            Pre-order Now
          </Button>
          <p className="mt-2 text-center text-xs font-medium text-muted-foreground italic">
            Only buyers can place orders.
          </p>
        </>
      ) : unavailableReason ? (
        <>
          <Button disabled className="h-11 w-full rounded-full">
            {isSoldOut ? "Sold Out" : "Pre-order Now"}
          </Button>
          <p className="mt-2 text-center text-xs font-medium text-destructive">
            {unavailableReason}
          </p>
        </>
      ) : !showForm ? (
        <Button
          type="button"
          onClick={() => setShowForm(true)}
          aria-expanded={showForm}
          className="h-11 w-full rounded-full"
        >
          Pre-order Now
        </Button>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField id="buyerName" label="Name">
            <Input type="text" value={user.name ?? ""} disabled readOnly aria-readonly />
          </FormField>

          <FormField id="buyerEmail" label="Email">
            <Input type="email" value={user.email ?? ""} disabled readOnly aria-readonly />
          </FormField>

          <FormField id="buyerPhone" label="Phone" error={errors.phone}>
            <Input
              {...fieldErrorProps("buyerPhone", errors.phone)}
              type="tel"
              name="buyerPhone"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clearError("phone");
              }}
            />
          </FormField>

          <FormField id="deliveryDistrict" label="Delivery District" error={errors.district}>
            <Select
              {...fieldErrorProps("deliveryDistrict", errors.district)}
              name="deliveryDistrict"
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

          <FormField id="deliveryAddress" label="Delivery Address" error={errors.address}>
            <textarea
              {...fieldErrorProps("deliveryAddress", errors.address)}
              name="deliveryAddress"
              rows={3}
              placeholder="House, road, area..."
              value={address}
              onChange={(event) => {
                setAddress(event.target.value);
                clearError("address");
              }}
              className={textareaClassName}
            />
          </FormField>

          <FormField
            id="quantityKg"
            label="Quantity (kg)"
            error={errors.quantity}
            hint={`Minimum order ${minOrderKg} kg · ${batch.availableKg} kg available`}
          >
            <Input
              {...fieldErrorProps("quantityKg", errors.quantity)}
              type="number"
              name="quantityKg"
              inputMode="numeric"
              min={minOrderKg}
              step={1}
              placeholder={`Min ${minOrderKg} kg`}
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);
                clearError("quantity");
              }}
            />
          </FormField>

          <div className="space-y-1.5 rounded-lg bg-muted p-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {summaryQuantity} kg × {formatBDT(batch.pricePerKg)}
              </span>
              <span className="font-medium text-foreground">{formatBDT(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Delivery charge</span>
              <span className="font-medium text-foreground">{formatBDT(deliveryCharge)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-1.5 font-semibold">
              <span className="text-foreground">Total</span>
              <span className="text-foreground">{formatBDT(total)}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setShowForm(false)}
              className="h-11 rounded-full px-5"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-11 flex-1 rounded-full">
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden /> Redirecting to payment...
                </>
              ) : (
                "Place Pre-order & Pay"
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
