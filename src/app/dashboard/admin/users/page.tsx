"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { getAdminUsers, setUserVerified, type AdminUser } from "@/lib/api";
import { getInitials } from "@/lib/auth-utils";
import { formatDateTime } from "@/lib/format";

const ROLE_OPTIONS = [
  { value: "", label: "All Roles" },
  { value: "user", label: "User" },
  { value: "operator", label: "Operator" },
  { value: "admin", label: "Admin" },
] as const;

const ROLE_LABEL: Record<string, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

function userId(user: AdminUser): string {
  return user._id ?? user.id ?? "";
}

function UserAvatar({ user }: { user: AdminUser }) {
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

function RoleBadge({ role }: { role: string }) {
  return (
    <span className="inline-flex rounded-full bg-(--status-open-bg) px-2 py-0.5 text-[11px] font-medium text-(--status-open-fg)">
      {ROLE_LABEL[role] ?? role}
    </span>
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [roleFilter, setRoleFilter] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [verifyBusyId, setVerifyBusyId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getAdminUsers(roleFilter || undefined, controller.signal)
      .then((fetched) => {
        setUsers(fetched);
        setErrorMessage(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setErrorMessage(
          error instanceof Error ? error.message : "Could not load users. Please try again.",
        );
      });
    return () => controller.abort();
  }, [roleFilter, retryCount]);

  async function handleToggleVerified(user: AdminUser) {
    const nextVerified = user.isVerified !== true;
    const id = userId(user);
    setVerifyBusyId(id);
    try {
      const updated = await setUserVerified(id, nextVerified);
      setUsers((prev) =>
        prev
          ? prev.map((item) => (userId(item) === userId(updated) ? updated : item))
          : prev,
      );
      toast.success({
        title: nextVerified ? "Operator verified" : "Operator unverified",
        description: nextVerified
          ? `${updated.name} can now create harvest batches.`
          : `${updated.name} can no longer create new harvest batches.`,
      });
    } catch (error) {
      toast.error({
        title: "Could not update verification",
        description:
          error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
    } finally {
      setVerifyBusyId(null);
    }
  }

  function renderVerification(user: AdminUser) {
    if (user.role !== "operator") {
      return <span className="text-muted-foreground">—</span>;
    }
    return <StatusBadge status={user.isVerified === true ? "verified" : "unverified"} />;
  }

  function renderAction(user: AdminUser) {
    if (user.role !== "operator") return null;
    const isVerified = user.isVerified === true;
    const isBusy = verifyBusyId === userId(user);

    return (
      <Button
        type="button"
        size="sm"
        variant={isVerified ? "outline" : "default"}
        disabled={isBusy}
        onClick={() => handleToggleVerified(user)}
        className="h-8 rounded-full px-3"
      >
        {isBusy ? <Loader2 className="animate-spin" aria-hidden /> : null}
        {isVerified ? "Unverify" : "Verify"}
      </Button>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Manage Users</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            All registered buyers, operators and admins on KrishiHaat.
          </p>
        </div>
        <div className="w-44">
          <Select
            aria-label="Filter users by role"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {!users && !errorMessage ? (
        <div className="mt-6 space-y-3" aria-label="Loading users">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      ) : errorMessage ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <h3 className="text-lg font-semibold text-foreground">Couldn&apos;t load users</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{errorMessage}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-5 h-10 rounded-full px-5"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>
      ) : users && users.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
            <Users className="size-7" aria-hidden />
          </span>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            {roleFilter ? "No users with this role" : "No users yet"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {roleFilter
              ? "No accounts currently have this role. Try a different filter."
              : "Registered accounts will appear here."}
          </p>
          {roleFilter ? (
            <Button
              type="button"
              variant="outline"
              className="mt-5 h-10 rounded-full px-5"
              onClick={() => setRoleFilter("")}
            >
              Show all roles
            </Button>
          ) : null}
        </div>
      ) : users ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {users.length} {users.length === 1 ? "user" : "users"}
            {roleFilter ? ` with role “${ROLE_LABEL[roleFilter] ?? roleFilter}”` : " in total"}
          </p>

          <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3">User</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-4 py-3">District</th>
                  <th scope="col" className="px-4 py-3">Joined</th>
                  <th scope="col" className="px-4 py-3">Verification</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => (
                  <tr
                    key={userId(user)}
                    className="align-middle transition-colors hover:bg-muted/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <span className="block truncate font-medium text-foreground">
                            {user.name}
                          </span>
                          {user.farmName ? (
                            <span className="block truncate text-xs text-muted-foreground">
                              {user.farmName}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="max-w-52 px-4 py-3 break-all text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {user.district || "—"}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {user.createdAt ? formatDateTime(user.createdAt) : "—"}
                    </td>
                    <td className="px-4 py-3">{renderVerification(user)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">{renderAction(user)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 space-y-4 md:hidden">
            {users.map((user) => (
              <article
                key={userId(user)}
                className="rounded-lg border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <UserAvatar user={user} />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-foreground">{user.name}</h3>
                    <p className="truncate text-sm break-all text-muted-foreground">{user.email}</p>
                    {user.farmName ? (
                      <p className="text-xs text-muted-foreground">{user.farmName}</p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <RoleBadge role={user.role} />
                      {renderVerification(user)}
                    </div>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-center text-sm">
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">District</dt>
                    <dd className="mt-0.5 font-medium text-foreground">{user.district || "—"}</dd>
                  </div>
                  <div className="rounded-lg bg-muted px-2 py-2">
                    <dt className="text-xs text-muted-foreground">Joined</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {user.createdAt ? formatDateTime(user.createdAt) : "—"}
                    </dd>
                  </div>
                </dl>
                {user.role === "operator" ? (
                  <div className="mt-3 flex justify-end">{renderAction(user)}</div>
                ) : null}
              </article>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
