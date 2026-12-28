"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
import { authClient, signIn, useSession } from "@/lib/auth-client";
import {
  getDashboardHrefForUser,
  getFriendlyAuthError,
  getRedirectFromWindow,
  isValidEmail,
} from "@/lib/auth-utils";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.58v3h3.88c2.27-2.09 3.57-5.18 3.57-8.77z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3.02c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.11C3.27 21.31 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.27A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.27V6.62H1.29a12 12 0 0 0 0 10.76l4-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.78c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.98 11.98 0 0 0 12 0C7.31 0 3.27 2.69 1.29 6.62l4 3.11C6.23 6.89 8.88 4.78 12 4.78z"
      />
    </svg>
  );
}

type LoginErrors = {
  email?: string;
  password?: string;
};

function validateLogin(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};
  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!password) {
    errors.password = "Password is required.";
  }
  return errors;
}

export default function LoginPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const hasRedirectedRef = useRef(false);

  // Logged-in users go to their dashboard (or back to the page they tried to open).
  useEffect(() => {
    if (isPending || !session?.user || hasRedirectedRef.current) return;
    hasRedirectedRef.current = true;
    const target = getRedirectFromWindow() ?? getDashboardHrefForUser(session.user);
    router.replace(target);
  }, [isPending, session, router]);

  if (isPending || session?.user) {
    return <AuthPageSkeleton />;
  }

  function handleRegisterClick(event: React.MouseEvent<HTMLAnchorElement>) {
    const redirectTo = getRedirectFromWindow();
    if (!redirectTo) return;
    event.preventDefault();
    router.push(`/register?redirectTo=${encodeURIComponent(redirectTo)}`);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateLogin(email, password);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    const { data, error } = await signIn.email({
      email: email.trim(),
      password,
    });

    if (error) {
      toast.error({
        title: "Login failed",
        description: getFriendlyAuthError(error, "login"),
      });
      setIsSubmitting(false);
      return;
    }

    toast.success({ title: "Welcome back!", description: "You have logged in successfully." });
    const { data: refreshed } = await authClient.getSession();
    const user = refreshed?.user ?? data?.user;
    const target = getRedirectFromWindow() ?? getDashboardHrefForUser(user);
    router.replace(target);
    router.refresh();
  }

  async function handleGoogleLogin() {
    setIsGoogleLoading(true);
    // Land back on /login (which forwards by role), or on the intended page.
    const callbackPath = getRedirectFromWindow() ?? "/login";
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}${callbackPath}`,
    });
    if (error) {
      toast.error({
        title: "Google login failed",
        description: getFriendlyAuthError(error, "login"),
      });
      setIsGoogleLoading(false);
    }
    // On success the browser is redirected to Google, then back via callbackURL.
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to pre-order fresh harvests from local farmers.">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
          />
        </FormField>

        <FormField id="password" label="Password" error={errors.password}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            error={errors.password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
          />
        </FormField>

        <Button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="h-10 w-full rounded-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" aria-hidden /> Logging in...
            </>
          ) : (
            "Login"
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or continue with</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={isSubmitting || isGoogleLoading}
        onClick={handleGoogleLogin}
        className="h-10 w-full rounded-full"
      >
        {isGoogleLoading ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <GoogleIcon />
        )}
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          onClick={handleRegisterClick}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Register
        </Link>
      </p>
    </AuthShell>
  );
}
