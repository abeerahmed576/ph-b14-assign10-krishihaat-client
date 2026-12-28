"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2, Tractor, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  AuthPageSkeleton,
  AuthShell,
  fieldErrorProps,
  FormField,
  PasswordInput,
} from "@/components/auth/auth-ui";
import { signUp, useSession } from "@/lib/auth-client";
import {
  getDashboardHrefForUser,
  getFriendlyAuthError,
  getRedirectFromWindow,
  isValidEmail,
} from "@/lib/auth-utils";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type AccountType = "user" | "operator";

type RegisterErrors = {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  district?: string;
  farmName?: string;
};

function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required.";
  const missing: string[] = [];
  if (password.length < 6) missing.push("at least 6 characters");
  if (!/[A-Z]/.test(password)) missing.push("one uppercase letter");
  if (!/[a-z]/.test(password)) missing.push("one lowercase letter");
  return missing.length > 0 ? `Password must include ${missing.join(", ")}.` : undefined;
}

function validateRegister(values: {
  name: string;
  email: string;
  password: string;
  phone: string;
  district: string;
  accountType: AccountType;
  farmName: string;
}): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!values.name.trim()) {
    errors.name = "Full name is required.";
  }
  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  const passwordError = validatePassword(values.password);
  if (passwordError) errors.password = passwordError;

  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (values.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!values.district) {
    errors.district = "Please select your district.";
  } else if (!(BANGLADESH_DISTRICTS as readonly string[]).includes(values.district)) {
    errors.district = "Please select a district from the list.";
  }

  if (values.accountType === "operator" && !values.farmName.trim()) {
    errors.farmName = "Farm / group name is required for operator accounts.";
  }

  return errors;
}

const selectClassName = (hasError?: string) =>
  cn(
    "flex h-10 w-full items-center rounded-lg border border-input bg-background px-3 pr-9 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
    !hasError && "text-foreground",
  );

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [farmName, setFarmName] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasRedirectedRef = useRef(false);

  // Logged-in users go to their dashboard instead of the register page.
  useEffect(() => {
    if (isPending || !session?.user || hasRedirectedRef.current) return;
    hasRedirectedRef.current = true;
    const target = getRedirectFromWindow() ?? getDashboardHrefForUser(session.user);
    router.replace(target);
  }, [isPending, session, router]);

  if (isPending || session?.user) {
    return <AuthPageSkeleton />;
  }

  function handleLoginClick(event: React.MouseEvent<HTMLAnchorElement>) {
    const redirectTo = getRedirectFromWindow();
    if (!redirectTo) return;
    event.preventDefault();
    router.push(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
  }

  function clearError(key: keyof RegisterErrors) {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateRegister({
      name,
      email,
      password,
      phone,
      district,
      accountType,
      farmName,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    const { data, error } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      role: accountType,
      phone: phone.trim(),
      district,
      farmName: accountType === "operator" ? farmName.trim() : undefined,
    });

    if (error) {
      const message = getFriendlyAuthError(error, "register");
      if (message.startsWith("An account with this email already exists")) {
        setErrors({ email: message });
      }
      toast.error({ title: "Registration failed", description: message });
      setIsSubmitting(false);
      return;
    }

    toast.success({
      title: "Account created!",
      description:
        accountType === "operator"
          ? "Your operator account is waiting for admin verification."
          : "Welcome to KrishiHaat! You have registered successfully.",
    });

    const target =
      getRedirectFromWindow() ?? getDashboardHrefForUser(data?.user ?? { role: accountType });
    router.replace(target);
    router.refresh();
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join KrishiHaat to pre-order harvests or sell yours directly."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField id="name" label="Full Name" error={errors.name}>
          <Input
            {...fieldErrorProps("name", errors.name)}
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

        <FormField id="email" label="Email" error={errors.email}>
          <Input
            {...fieldErrorProps("email", errors.email)}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
          />
        </FormField>

        <FormField
          id="password"
          label="Password"
          error={errors.password}
          hint="At least 6 characters, with one uppercase and one lowercase letter."
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            error={errors.password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearError("password");
            }}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="phone" label="Phone" error={errors.phone}>
            <Input
              {...fieldErrorProps("phone", errors.phone)}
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

          <FormField id="district" label="District" error={errors.district}>
            <div className="relative">
              <select
                {...fieldErrorProps("district", errors.district)}
                name="district"
                value={district}
                onChange={(event) => {
                  setDistrict(event.target.value);
                  clearError("district");
                }}
                className={selectClassName(errors.district)}
              >
                <option value="" disabled>
                  Select district
                </option>
                {BANGLADESH_DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
            </div>
          </FormField>
        </div>

        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-foreground">Account Type</legend>
          <div className="flex gap-3" role="radiogroup" aria-label="Account type">
            <label className="flex-1 cursor-pointer">
              <input
                type="radio"
                name="account-type"
                value="user"
                checked={accountType === "user"}
                onChange={() => setAccountType("user")}
                className="peer sr-only"
              />
              <span className="flex h-10 items-center justify-center gap-2 rounded-full border border-input text-sm font-medium text-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
                <UserRound className="size-4" aria-hidden /> User (Buyer)
              </span>
            </label>
            <label className="flex-1 cursor-pointer">
              <input
                type="radio"
                name="account-type"
                value="operator"
                checked={accountType === "operator"}
                onChange={() => setAccountType("operator")}
                className="peer sr-only"
              />
              <span className="flex h-10 items-center justify-center gap-2 rounded-full border border-input text-sm font-medium text-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
                <Tractor className="size-4" aria-hidden /> Operator
              </span>
            </label>
          </div>
          {accountType === "operator" ? (
            <p className="text-xs text-muted-foreground">
              Operator accounts need admin verification before you can post harvest batches.
            </p>
          ) : null}
        </fieldset>

        {accountType === "operator" ? (
          <FormField id="farmName" label="Farm / Group Name" error={errors.farmName}>
            <Input
              {...fieldErrorProps("farmName", errors.farmName)}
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

        <Button type="submit" disabled={isSubmitting} className="h-10 w-full rounded-full">
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden /> Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          onClick={handleLoginClick}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
