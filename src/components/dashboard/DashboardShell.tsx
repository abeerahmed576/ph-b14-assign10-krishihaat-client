"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  CirclePlus,
  House,
  Layers,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  PanelLeft,
  ReceiptText,
  ShoppingBasket,
  Sparkles,
  Sprout,
  UserRound,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { signOut, useSession } from "@/lib/auth-client";
import {
  getDashboardHrefForUser,
  getInitials,
  getRole,
  type UserRole,
} from "@/lib/auth-utils";
import { cn } from "@/lib/utils";

type DashboardUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  isVerified?: boolean | null;
};

type MenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const PROFILE_ITEM: MenuItem = {
  label: "Profile",
  href: "/dashboard/profile",
  icon: UserRound,
};

const MENUS: Record<UserRole, MenuItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    {
      label: "My Orders",
      href: "/dashboard/user/orders",
      icon: ShoppingBasket,
    },
    {
      label: "Payment History",
      href: "/dashboard/user/payments",
      icon: Wallet,
    },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    {
      label: "Add a Batch",
      href: "/dashboard/operator/add-batch",
      icon: CirclePlus,
    },
    {
      label: "My Batches",
      href: "/dashboard/operator/my-batches",
      icon: Layers,
    },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: Layers },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: ReceiptText,
    },
  ],
};

const ROLE_LABEL: Record<UserRole, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

function getMenu(role: UserRole): MenuItem[] {
  return [...MENUS[role], PROFILE_ITEM];
}

function isPathActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getActiveItem(
  pathname: string | null,
  items: MenuItem[],
): MenuItem | undefined {
  return items
    .filter((item) => isPathActive(pathname, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];
}

function UserAvatar({ user }: { user: DashboardUser }) {
  if (user.image) {
    return (
      <Image
        src={user.image}
        alt={user.name ?? "Profile photo"}
        width={40}
        height={40}
        className="size-10 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
      {getInitials(user.name, user.email)}
    </span>
  );
}

function DashboardSkeleton() {
  return (
    <div
      className="flex min-h-screen bg-background"
      aria-label="Loading dashboard"
    >
      <div className="hidden w-64 shrink-0 flex-col gap-3 border-r border-border p-4 lg:flex">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="mt-4 h-9 w-full rounded-full" />
        <Skeleton className="h-9 w-full rounded-full" />
        <Skeleton className="h-9 w-full rounded-full" />
        <Skeleton className="h-9 w-full rounded-full" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex h-16 items-center gap-3 border-b border-border px-4 sm:px-6">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="ml-auto h-9 w-28 rounded-full" />
        </div>
        <div className="space-y-4 p-6">
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

function SidebarContent({
  user,
  role,
  items,
  activeHref,
  collapsed,
  onNavigate,
  onLogout,
}: {
  user: DashboardUser;
  role: UserRole;
  items: MenuItem[];
  activeHref?: string;
  collapsed: boolean;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const isUnverifiedOperator = role === "operator" && user.isVerified !== true;

  return (
    <>
      <div
        className={cn(
          "flex h-16 items-center px-4",
          collapsed && "justify-center px-2",
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="KrishiHaat home"
          className="flex items-center gap-2"
        >
          <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="size-5" aria-hidden />
          </span>
          {!collapsed ? (
            <span className="text-lg font-bold tracking-tight text-foreground">
              Krishi<span className="text-primary">Haat</span>
            </span>
          ) : null}
        </Link>
        {!collapsed && (
          <div className="ml-1 px-1.5 py-0.5 rounded-full bg-(--status-open-bg) capitalize font-semibold text-sm text-primary">
            {role}
          </div>
        )}
      </div>

      <nav
        aria-label="Dashboard"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-2"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === activeHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4.5 shrink-0" aria-hidden />
              {!collapsed ? <span>{item.label}</span> : null}
            </Link>
          );
        })}
      </nav>

      {isUnverifiedOperator && collapsed ? (
        <div className="grid place-items-center pb-2">
          <span
            title="Your account is waiting for admin verification."
            className="grid size-9 place-items-center rounded-full bg-(--status-pending-bg) text-(--status-pending-fg)"
          >
            <AlertCircle className="size-4" aria-hidden />
          </span>
        </div>
      ) : null}

      {isUnverifiedOperator && !collapsed ? (
        <div className="mx-3 mb-3 rounded-lg bg-(--status-pending-bg) p-3 text-xs text-(--status-pending-fg)">
          <p className="font-semibold">Waiting for admin verification</p>
          <p className="mt-1">
            Your account is waiting for admin verification. You can create
            batches after you are verified.
          </p>
        </div>
      ) : null}

      <div className="border-t border-sidebar-border p-3">
        <div
          className={cn(
            "flex items-center gap-2.5 px-2 py-1.5",
            collapsed && "flex-col px-0",
          )}
        >
          <UserAvatar user={user} />
          {!collapsed ? (
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium text-foreground">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              {/* <p className="text-xs text-muted-foreground"> */}
              {/* <p className="inline-flex px-2 py-0.5 font-medium rounded-full bg-(--status-open-bg) text-xs text-(--status-open-fg)">
                {ROLE_LABEL[role]}
              </p> */}
            </div>
          ) : null}
          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            title={collapsed ? "Logout" : undefined}
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as unknown as DashboardUser | undefined;
  const role: UserRole = getRole(user);
  const ownDashboard = getDashboardHrefForUser(user);

  const isAuthorized = (() => {
    if (!pathname || pathname === "/dashboard" || pathname === "/dashboard/")
      return false;
    if (
      pathname === "/dashboard/chat" ||
      pathname.startsWith("/dashboard/chat/")
    ) {
      return role === "user";
    }
    if (
      pathname === "/dashboard/profile" ||
      pathname.startsWith("/dashboard/profile/")
    ) {
      return true;
    }
    const prefix =
      role === "admin"
        ? "/dashboard/admin"
        : role === "operator"
          ? "/dashboard/operator"
          : "/dashboard/user";
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  })();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(
        `/login?redirectTo=${encodeURIComponent(pathname ?? ownDashboard)}`,
      );
      return;
    }
    if (!isAuthorized) {
      router.replace(ownDashboard);
    }
  }, [isPending, user, pathname, isAuthorized, ownDashboard, router]);

  if (isPending || !user || !isAuthorized) {
    return <DashboardSkeleton />;
  }

  const items = getMenu(role);
  const activeHref = getActiveItem(pathname, items)?.href;
  const pageTitle = pathname?.startsWith("/dashboard/chat")
    ? "Chat with FarmerVai"
    : (getActiveItem(pathname, items)?.label ?? "Dashboard");

  async function handleLogout() {
    try {
      await signOut();
      toast.success({
        title: "Logged out",
        description: "You have been logged out successfully.",
      });
      router.push("/");
      router.refresh();
    } catch {
      toast.error({ title: "Logout failed", description: "Please try again." });
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:flex",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <SidebarContent
          user={user}
          role={role}
          items={items}
          activeHref={activeHref}
          collapsed={collapsed}
          onLogout={handleLogout}
        />
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 h-full w-full bg-foreground/50"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-sidebar text-sidebar-foreground shadow-xl">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X className="size-4" aria-hidden />
            </button>
            <SidebarContent
              user={user}
              role={role}
              items={items}
              activeHref={activeHref}
              collapsed={false}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur sm:gap-3 sm:px-6">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="grid size-10 shrink-0 place-items-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((value) => !value)}
            className="hidden size-10 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none lg:grid"
          >
            <PanelLeft className="size-5" aria-hidden />
          </button>

          <h1 className="min-w-0 truncate text-base font-semibold text-foreground sm:text-lg">
            {pageTitle}
          </h1>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              aria-label="Back to Home"
              title="Back to Home"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-9 rounded-full px-3 sm:px-4",
              )}
            >
              <House className="size-4" aria-hidden />
              <span className="hidden sm:inline">Home</span>
            </Link>

            {role === "user" ? (
              <Link
                href="/dashboard/chat"
                aria-label="Chat with FarmerVai"
                title="Chat with FarmerVai"
                className={cn(
                  buttonVariants(),
                  "h-9 rounded-full px-3 sm:px-4",
                )}
              >
                <Sparkles className="size-4" aria-hidden />
                <span className="hidden md:inline">Chat with FarmerVai</span>
              </Link>
            ) : null}
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
