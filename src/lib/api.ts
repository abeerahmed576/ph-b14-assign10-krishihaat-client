const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

export type Batch = {
  _id: string;
  cropId?: string;
  cropName: string;
  category: string;
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg?: number;
  deliveryCharge?: number;
  status: string;
  operatorName?: string;
  farmName?: string;
  createdAt?: string;
};

export type BatchesResponse = {
  batches: Batch[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type BatchQueryParams = {
  search?: string;
  category?: string;
  district?: string;
  sort?: string;
  page?: number;
  limit?: number;
};

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string };
    if (data?.message) return data.message;
  } catch {
    // Fall through to the generic message below.
  }
  return `Request failed (${response.status}). Please try again.`;
}

export async function getBatches(
  params: BatchQueryParams,
  signal?: AbortSignal,
): Promise<BatchesResponse> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.category) query.set("category", params.category);
  if (params.district) query.set("district", params.district);
  if (params.sort) query.set("sort", params.sort);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const response = await fetch(`${API_BASE_URL}/api/batches?${query.toString()}`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as BatchesResponse;
}
