"use client";

import { useEffect, useState } from "react";
import { getActiveCrops, type Crop } from "@/lib/api";

export function useActiveCrops() {
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getActiveCrops(controller.signal)
      .then((fetched) => {
        setCrops(fetched);
        setError(null);
      })
      .catch((fetchError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Could not load crops. Please try again.",
        );
      });
    return () => controller.abort();
  }, [retryCount]);

  return {
    crops,
    error,
    retry: () => setRetryCount((count) => count + 1),
  };
}
