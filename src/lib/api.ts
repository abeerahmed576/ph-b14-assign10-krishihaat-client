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
  operatorEmail?: string;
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
  /** Only batches with availableKg > 0 (home page Open Harvest Batches). */
  availableOnly?: boolean;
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
  if (params.availableOnly) query.set("available", "true");

  const response = await fetch(`${API_BASE_URL}/api/batches?${query.toString()}`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as BatchesResponse;
}

/** Returns null when the batch does not exist (404); throws on other failures. */
export async function getBatchById(id: string): Promise<Batch | null> {
  const response = await fetch(`${API_BASE_URL}/api/batches/${encodeURIComponent(id)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Batch;
}

export type Order = {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image?: string;
  harvestDate: string;
  operatorEmail?: string;
  farmName?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  deliveryAddress?: string;
  deliveryDistrict?: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
  createdAt?: string;
};

export type PreorderPayload = {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
};

export type PreorderResponse = {
  url: string;
  orderId: string;
};

async function getAccessToken(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/auth/token`, {
    headers: { Accept: "application/json" },
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("Your session has expired. Please log in again.");
  }
  const data = (await response.json()) as { token?: unknown };
  if (typeof data.token !== "string" || !data.token) {
    throw new Error("Your session has expired. Please log in again.");
  }
  return data.token;
}

async function authorizedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const accessToken = await getAccessToken();
  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(init.headers ?? {}),
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export async function createPreorder(payload: PreorderPayload): Promise<PreorderResponse> {
  const response = await authorizedFetch("/api/payment/init", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as PreorderResponse;
}

export type Crop = {
  _id: string;
  name: string;
  category: string;
  image?: string;
  season?: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
};

export async function getActiveCrops(signal?: AbortSignal): Promise<Crop[]> {
  const response = await fetch(`${API_BASE_URL}/api/crops`, {
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { crops?: Crop[] };
  return data.crops ?? [];
}

export type CropPayload = {
  name: string;
  category: string;
  season: string;
  description: string;
  isActive: boolean;
};

function cropFormData(payload: CropPayload, image?: File | null): FormData {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("category", payload.category);
  formData.append("season", payload.season);
  formData.append("description", payload.description);
  formData.append("isActive", String(payload.isActive));
  if (image) formData.append("image", image);
  return formData;
}

export async function getAdminCrops(signal?: AbortSignal): Promise<Crop[]> {
  const response = await authorizedFetch("/api/admin/crops", { signal });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { crops?: Crop[] };
  return data.crops ?? [];
}

export async function createCrop(payload: CropPayload, image: File): Promise<Crop> {
  const response = await authorizedFetch("/api/admin/crops", {
    method: "POST",
    body: cropFormData(payload, image),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Crop;
}

export async function updateCrop(
  id: string,
  payload: CropPayload,
  image?: File | null,
): Promise<Crop> {
  const response = await authorizedFetch(`/api/admin/crops/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: cropFormData(payload, image),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Crop;
}

export async function setCropActive(id: string, isActive: boolean): Promise<Crop> {
  const response = await authorizedFetch(
    `/api/admin/crops/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Crop;
}

export async function deleteCrop(id: string): Promise<void> {
  const response = await authorizedFetch(`/api/admin/crops/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
}

export async function getAdminBatches(
  status?: string,
  signal?: AbortSignal,
): Promise<Batch[]> {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  const queryString = query.toString();
  const response = await authorizedFetch(
    `/api/admin/batches${queryString ? `?${queryString}` : ""}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { batches?: Batch[] };
  return data.batches ?? [];
}

export type Transaction = {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  amount: number;
  currency: string;
  status: string;
  cardType: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt?: string;
};

export type AdminTransactionsResponse = {
  transactions: Transaction[];
  totalRevenue: number;
};

export async function getAdminTransactions(
  status?: string,
  signal?: AbortSignal,
): Promise<AdminTransactionsResponse> {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  const queryString = query.toString();
  const response = await authorizedFetch(
    `/api/admin/transactions${queryString ? `?${queryString}` : ""}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as AdminTransactionsResponse;
}

export type AdminUser = {
  _id: string;
  id?: string;
  name: string;
  email: string;
  image?: string | null;
  role: string;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export async function getAdminUsers(
  role?: string,
  signal?: AbortSignal,
): Promise<AdminUser[]> {
  const query = new URLSearchParams();
  if (role) query.set("role", role);
  const queryString = query.toString();
  const response = await authorizedFetch(
    `/api/admin/users${queryString ? `?${queryString}` : ""}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { users?: AdminUser[] };
  return data.users ?? [];
}

export async function setUserVerified(
  id: string,
  isVerified: boolean,
): Promise<AdminUser> {
  const response = await authorizedFetch(
    `/api/admin/users/${encodeURIComponent(id)}/verify`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVerified }),
    },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as AdminUser;
}

export type ProfileUpdatePayload = {
  name: string;
  phone: string;
  district: string;
  address: string;
  farmName?: string;
};

export type ProfileUser = AdminUser;

export async function updateUserProfile(
  payload: ProfileUpdatePayload,
  image?: File | null,
): Promise<ProfileUser> {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("phone", payload.phone);
  formData.append("district", payload.district);
  formData.append("address", payload.address);
  if (payload.farmName !== undefined) formData.append("farmName", payload.farmName);
  if (image) formData.append("image", image);

  const response = await authorizedFetch("/api/user/me", {
    method: "PATCH",
    body: formData,
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as ProfileUser;
}

export async function getMyOrders(
  status?: string,
  signal?: AbortSignal,
): Promise<Order[]> {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  const queryString = query.toString();
  const response = await authorizedFetch(
    `/api/orders/my${queryString ? `?${queryString}` : ""}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { orders?: Order[] };
  return data.orders ?? [];
}

export async function getMyPayments(signal?: AbortSignal): Promise<Transaction[]> {
  const response = await authorizedFetch("/api/payments/my", { signal });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { payments?: Transaction[] };
  return data.payments ?? [];
}

export type AiChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function sendAiChat(payload: {
  batchId: string;
  message: string;
  history: AiChatMessage[];
}): Promise<{ reply: string }> {
  const response = await authorizedFetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as { reply: string };
}

export type CreateBatchPayload = {
  cropId: string;
  title: string;
  description: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
};

export async function createBatch(
  payload: CreateBatchPayload,
  image: File,
): Promise<Batch> {
  const formData = new FormData();
  formData.append("cropId", payload.cropId);
  formData.append("title", payload.title);
  formData.append("description", payload.description);
  formData.append("district", payload.district);
  formData.append("harvestDate", payload.harvestDate);
  formData.append("totalKg", String(payload.totalKg));
  formData.append("pricePerKg", String(payload.pricePerKg));
  formData.append("minOrderKg", String(payload.minOrderKg));
  formData.append("deliveryCharge", String(payload.deliveryCharge));
  formData.append("image", image);

  const response = await authorizedFetch("/api/batches", {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Batch;
}

export async function getMyBatches(signal?: AbortSignal): Promise<Batch[]> {
  const response = await authorizedFetch("/api/batches/mine", { signal });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { batches?: Batch[] };
  return data.batches ?? [];
}

export async function updateBatch(
  id: string,
  payload: CreateBatchPayload,
  image?: File | null,
): Promise<Batch> {
  const formData = new FormData();
  formData.append("cropId", payload.cropId);
  formData.append("title", payload.title);
  formData.append("description", payload.description);
  formData.append("district", payload.district);
  formData.append("harvestDate", payload.harvestDate);
  formData.append("totalKg", String(payload.totalKg));
  formData.append("pricePerKg", String(payload.pricePerKg));
  formData.append("minOrderKg", String(payload.minOrderKg));
  formData.append("deliveryCharge", String(payload.deliveryCharge));
  if (image) formData.append("image", image);

  const response = await authorizedFetch(`/api/batches/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: formData,
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Batch;
}

export async function updateBatchStatus(
  id: string,
  status: "dispatched" | "delivered" | "cancelled",
): Promise<Batch> {
  const response = await authorizedFetch(`/api/batches/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Batch;
}

export async function deleteBatch(id: string): Promise<void> {
  const response = await authorizedFetch(`/api/batches/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
}

export type BatchOrdersSummary = {
  totalOrders: number;
  totalKgSold: number;
  kgLeft: number;
  revenue: number;
};

export type BatchOrdersResponse = {
  batch: Batch;
  orders: Order[];
  summary: BatchOrdersSummary;
};

export async function getBatchOrders(
  batchId: string,
  signal?: AbortSignal,
): Promise<BatchOrdersResponse> {
  const response = await authorizedFetch(
    `/api/batches/${encodeURIComponent(batchId)}/orders`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as BatchOrdersResponse;
}

export type UserStats = {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
};

export type OperatorStats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
};

export type RevenueByCategory = {
  category: string;
  revenue: number;
};

export type AdminStats = {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: RevenueByCategory[];
};

async function getStats<T>(path: string): Promise<T> {
  const response = await authorizedFetch(path);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as T;
}

export function getUserStats(): Promise<UserStats> {
  return getStats<UserStats>("/api/user/stats");
}

export function getOperatorStats(): Promise<OperatorStats> {
  return getStats<OperatorStats>("/api/operator/stats");
}

export function getAdminStats(): Promise<AdminStats> {
  return getStats<AdminStats>("/api/admin/stats");
}

/** Returns null when the order does not exist or is not owned by the buyer. */
export async function getOrderById(id: string): Promise<Order | null> {
  const response = await authorizedFetch(`/api/orders/${encodeURIComponent(id)}`);
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as Order;
}
