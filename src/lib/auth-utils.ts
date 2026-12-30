export type UserRole = "user" | "operator" | "admin";

const DASHBOARD_HREF: Record<UserRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export function getRole(user: unknown): UserRole {
  if (!user || typeof user !== "object") return "user";
  const role = (user as { role?: unknown }).role;
  return role === "operator" || role === "admin" ? role : "user";
}

export function getDashboardHrefForUser(user: unknown): string {
  return DASHBOARD_HREF[getRole(user)];
}

export function getInitials(name?: string | null, email?: string | null): string {
  const source = (name?.trim() || email?.trim() || "?").split("@")[0] ?? "?";
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** Only internal paths are allowed as post-auth destinations. */
export function sanitizeInternalPath(value: string | null | undefined): string | null {
  if (!value) return null;
  const path = value.trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return null;
  }
  if (path.includes("://")) return null;
  const pathname = path.split(/[?#]/)[0];
  if (pathname === "/login" || pathname === "/register") return null;
  return path;
}

const REDIRECT_PARAM_NAMES = ["redirectTo", "callbackUrl", "next", "redirect"] as const;

/** Read the post-login destination from the URL in a callback/effect (per Next.js docs). */
export function getRedirectFromWindow(): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  for (const name of REDIRECT_PARAM_NAMES) {
    const target = sanitizeInternalPath(params.get(name));
    if (target) return target;
  }
  return null;
}

type AuthErrorLike = {
  message?: string;
  code?: string;
  status?: number;
} | null | undefined;

export function getFriendlyAuthError(
  error: AuthErrorLike,
  context: "login" | "register",
): string {
  const message = error?.message?.trim();
  const lowered = `${error?.code ?? ""} ${message ?? ""}`.toLowerCase();

  if (lowered.includes("already") && lowered.includes("exist")) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (
    context === "login" &&
    (lowered.includes("invalid") ||
      lowered.includes("credential") ||
      lowered.includes("password"))
  ) {
    return "Invalid email or password. Please try again.";
  }
  if (lowered.includes("fetch") || lowered.includes("network")) {
    return "Could not connect to the server. Please try again.";
  }
  return (
    message ||
    (context === "login"
      ? "Could not log in. Please try again."
      : "Could not create your account. Please try again.")
  );
}
