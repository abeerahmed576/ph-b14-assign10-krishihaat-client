"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SearchX } from "lucide-react";
import BatchCard from "@/components/batches/BatchCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatches, type BatchesResponse } from "@/lib/api";
import { BANGLADESH_DISTRICTS, CROP_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const PAGE_LIMIT = 9;

const SORT_OPTIONS = [
  { value: "", label: "Latest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest-date", label: "Harvest Date: Soonest" },
] as const;

function parsePage(value: string | null): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
}

function getPageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages = new Set([
    1,
    2,
    total - 1,
    total,
    current - 1,
    current,
    current + 1,
  ]);
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (previous && page - previous > 1) items.push("ellipsis");
    items.push(page);
    previous = page;
  }
  return items;
}

export function BatchesContentSkeleton() {
  return (
    <div aria-label="Loading harvest batches">
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-10 min-w-55 flex-1 rounded-lg" />
        <Skeleton className="h-10 w-44 rounded-lg" />
        <Skeleton className="h-10 w-44 rounded-lg" />
        <Skeleton className="h-10 w-48 rounded-lg" />
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="aspect-4/5 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export default function BatchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setPrevSearch(search);
    setSearchInput(search);
  }

  const [result, setResult] = useState<{
    key: string;
    data: BatchesResponse;
  } | null>(null);
  const [errorState, setErrorState] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const requestKey = JSON.stringify({
    search,
    category,
    district,
    sort,
    page,
    retryCount,
  });
  const data = result?.key === requestKey ? result.data : null;
  const error = errorState?.key === requestKey ? errorState.message : null;
  const isLoading = !data && !error;

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      const queryString = params.toString();
      router.push(queryString ? `/batches?${queryString}` : "/batches", {
        scroll: false,
      });
    },
    [router, searchParams],
  );

  // Debounced search: typing updates the URL, which triggers the server query.
  useEffect(() => {
    if (searchInput.trim() === search) return;
    const timeout = setTimeout(() => {
      updateParams({ search: searchInput.trim() || null, page: null });
    }, 500);
    return () => clearTimeout(timeout);
  }, [searchInput, search, updateParams]);

  useEffect(() => {
    const controller = new AbortController();
    getBatches(
      {
        search: search || undefined,
        category: category || undefined,
        district: district || undefined,
        sort: sort || undefined,
        page,
        limit: PAGE_LIMIT,
      },
      controller.signal,
    )
      .then((response) => setResult({ key: requestKey, data: response }))
      .catch((fetchError: unknown) => {
        if (controller.signal.aborted) return;
        setErrorState({
          key: requestKey,
          message:
            fetchError instanceof Error
              ? fetchError.message
              : "Could not load harvest batches. Please try again.",
        });
      });
    return () => controller.abort();
  }, [search, category, district, sort, page, requestKey]);

  const hasActiveFilters = Boolean(search || category || district || sort);
  const totalPages = data?.totalPages ?? 0;
  const pageItems = getPageItems(page, totalPages);
  const showingFrom = data && data.total > 0 ? (page - 1) * PAGE_LIMIT + 1 : 0;
  const showingTo = data ? Math.min(page * PAGE_LIMIT, data.total) : 0;

  function clearFilters() {
    setSearchInput("");
    router.push("/batches", { scroll: false });
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-55 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Search by batch title or crop name"
            placeholder="Search by title or crop name..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className="pl-9"
          />
        </div>

        <div className="w-44">
          <Select
            aria-label="Filter by category"
            value={category}
            onChange={(event) =>
              updateParams({ category: event.target.value || null, page: null })
            }
          >
            <option value="">All Categories</option>
            {CROP_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-44">
          <Select
            aria-label="Filter by district"
            value={district}
            onChange={(event) =>
              updateParams({ district: event.target.value || null, page: null })
            }
          >
            <option value="">All Districts</option>
            {BANGLADESH_DISTRICTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-48">
          <Select
            aria-label="Sort batches"
            value={sort}
            onChange={(event) =>
              updateParams({ sort: event.target.value || null, page: null })
            }
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {data ? (
        <p className="mt-4 text-sm text-muted-foreground" role="status">
          {data.total} harvest {data.total === 1 ? "batch" : "batches"} found
          {data.total > 0
            ? ` — showing ${showingFrom}–${showingTo} of ${data.total}`
            : ""}
        </p>
      ) : null}

      {isLoading ? (
        <div aria-label="Loading harvest batches" className="mt-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="aspect-4/5 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-16 text-center">
          <SearchX className="size-10 text-muted-foreground" aria-hidden />
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            Couldn&apos;t load harvest batches
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-5 h-10 rounded-full px-5"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </Button>
        </div>
      ) : data && data.batches.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-lg border border-border bg-card px-6 py-16 text-center">
          <SearchX className="size-10 text-muted-foreground" aria-hidden />
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            {data.total > 0
              ? "No batches on this page"
              : "No harvest batches found"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {data.total > 0
              ? "This page is out of range. Go back to the first page to see the results."
              : "Nothing matches your search right now. Try a different search or clear the filters."}
          </p>
          {data.total > 0 ? (
            <Button
              type="button"
              className="mt-5 h-10 rounded-full px-5"
              onClick={() => updateParams({ page: "1" })}
            >
              Go to first page
            </Button>
          ) : hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              className="mt-5 h-10 rounded-full px-5"
              onClick={clearFilters}
            >
              Clear search &amp; filters
            </Button>
          ) : null}
        </div>
      ) : data ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.batches.map((batch) => (
            <BatchCard key={batch._id} batch={batch} />
          ))}
        </div>
      ) : null}

      {data && totalPages > 1 ? (
        <nav
          aria-label="Pagination"
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1}
            onClick={() => updateParams({ page: String(page - 1) })}
            className="h-10 rounded-full px-4"
          >
            <ChevronLeft className="size-4" aria-hidden /> Previous
          </Button>

          {pageItems.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                className="px-1 text-muted-foreground"
                aria-hidden
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-label={`Go to page ${item}`}
                aria-current={item === page ? "page" : undefined}
                onClick={() => updateParams({ page: String(item) })}
                className={cn(
                  buttonVariants({
                    variant: item === page ? "default" : "outline",
                  }),
                  "h-10 min-w-10 rounded-full px-3",
                )}
              >
                {item}
              </button>
            ),
          )}

          <Button
            type="button"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => updateParams({ page: String(page + 1) })}
            className="h-10 rounded-full px-4"
          >
            Next <ChevronRight className="size-4" aria-hidden />
          </Button>
        </nav>
      ) : null}
    </>
  );
}
