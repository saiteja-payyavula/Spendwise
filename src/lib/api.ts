const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

async function request(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const res = await fetch(input, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  return res;
}

async function json<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    let message = "Request failed";
    try {
      const parsed = JSON.parse(text);
      message = parsed?.error ?? parsed?.message ?? message;
    // eslint-disable-next-line no-empty
    } catch {}
    throw new Error(message);
  }
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

// ---------- Auth ----------
export async function apiRegister(body: {
  name: string;
  email: string;
  password: string;
}) {
  const res = await request(`${API_BASE}/auth/register`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json<{ user: { id: string; name: string; email: string } }>(res);
}

export async function apiLogin(body: { email: string; password: string }) {
  const res = await request(`${API_BASE}/auth/login`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json<{ user: { id: string; name: string; email: string } }>(res);
}

export async function apiGoogleAuth(body: {
  credential: string;
}) {
  const res = await request(`${API_BASE}/auth/google`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json<{ user: { id: string; name: string; email: string } }>(res);
}

export async function apiMe() {
  const res = await request(`${API_BASE}/auth/me`, { method: "GET" });
  return json<{ user: { id: string; name: string; email: string; avatarUrl: string | null } }>(res);
}

export async function apiUpdateProfile(body: {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
}) {
  const res = await request(`${API_BASE}/auth/profile`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json<{ user: { id: string; name: string; email: string; avatarUrl: string | null } }>(res);
}

export async function apiLogout() {
  const res = await request(`${API_BASE}/auth/logout`, { method: "POST" });
  return json<{ ok: boolean }>(res);
}

// ---------- Transactions ----------
export type ApiTransaction = {
  id: string;
  title: string;
  amount: number;
  type: string;
  category: string;
  date: string;
  paymentMethod: string;
  description: string | null;
  userId: string;
  categoryId: string | null;
  cat: { id: string; name: string; color: string | null } | null;
  createdAt: string;
  updatedAt: string;
};

export async function apiListTransactions(params?: {
  startDate?: string;
  endDate?: string;
  category?: string;
  type?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.startDate) qs.set("startDate", params.startDate);
  if (params?.endDate) qs.set("endDate", params.endDate);
  if (params?.category) qs.set("category", params.category);
  if (params?.type) qs.set("type", params.type);
  const url = `${API_BASE}/transactions${qs.toString() ? "?" + qs.toString() : ""}`;
  const res = await request(url, { method: "GET" });
  return json<{ transactions: ApiTransaction[] }>(res);
}

export async function apiCreateTransaction(body: {
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  paymentMethod: string;
  description?: string | null;
  categoryId?: string | null;
}) {
  const res = await request(`${API_BASE}/transactions`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json<{ transaction: ApiTransaction }>(res);
}

export async function apiUpdateTransaction(
  id: string,
  body: Partial<{
    title: string;
    amount: number;
    type: "income" | "expense";
    category: string;
    date: string;
    paymentMethod: string;
    description: string | null;
    categoryId: string | null;
  }>
) {
  const res = await request(`${API_BASE}/transactions/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json<{ transaction: ApiTransaction }>(res);
}

export async function apiDeleteTransaction(id: string) {
  const res = await request(`${API_BASE}/transactions/${id}`, {
    method: "DELETE",
  });
  return json<{ ok: boolean }>(res);
}

// ---------- Categories ----------
export type ApiCategory = {
  id: string;
  name: string;
  type: string;
  icon: string | null;
  color: string | null;
  budgetLimit: number | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export async function apiListCategories() {
  const res = await request(`${API_BASE}/categories`, { method: "GET" });
  return json<{ categories: ApiCategory[] }>(res);
}

export async function apiCreateCategory(body: {
  name: string;
  type: "expense" | "income";
  icon?: string | null;
  color?: string | null;
  budgetLimit?: number | null;
}) {
  const res = await request(`${API_BASE}/categories`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json<{ category: ApiCategory }>(res);
}

export async function apiUpdateCategory(
  id: string,
  body: Partial<{
    name: string;
    type: "expense" | "income";
    icon: string | null;
    color: string | null;
    budgetLimit: number | null;
  }>
) {
  const res = await request(`${API_BASE}/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json<{ category: ApiCategory }>(res);
}

export async function apiDeleteCategory(id: string) {
  const res = await request(`${API_BASE}/categories/${id}`, {
    method: "DELETE",
  });
  return json<{ ok: boolean }>(res);
}

// ---------- Budgets ----------
export type ApiBudget = {
  id: string;
  month: string;
  amount: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export async function apiListBudgets() {
  const res = await request(`${API_BASE}/budgets`, { method: "GET" });
  return json<{ budgets: ApiBudget[] }>(res);
}

export async function apiSaveBudget(body: { month: string; amount: number }) {
  const res = await request(`${API_BASE}/budgets`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json<{ budget: ApiBudget }>(res);
}

export async function apiUpdateBudget(
  id: string,
  body: Partial<{ month: string; amount: number }>
) {
  const res = await request(`${API_BASE}/budgets/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json<{ budget: ApiBudget }>(res);
}

export async function apiDeleteBudget(id: string) {
  const res = await request(`${API_BASE}/budgets/${id}`, {
    method: "DELETE",
  });
  return json<{ ok: boolean }>(res);
}

// ---------- Dashboard ----------
export type ApiDashboardSummary = {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  totalIncome: number;
  totalExpenses: number;
  categorySpending: { name: string; value: number; color: string | null }[];
  recentTransactions: ApiTransaction[];
  budget: { usedPercent: number; amount: number; spent: number };
};

export async function apiDashboardSummary() {
  const res = await request(`${API_BASE}/dashboard/summary`, {
    method: "GET",
  });
  return json<ApiDashboardSummary>(res);
}
