export type Criteria = "product_quality" | "price" | "delivery_speed" | "ease_of_use" | "customer_service";
export const CRITERIA: { key: Criteria; label: string }[] = [
  { key: "product_quality", label: "Product quality" },
  { key: "price", label: "Price" },
  { key: "delivery_speed", label: "Delivery speed" },
  { key: "ease_of_use", label: "Ease of use" },
  { key: "customer_service", label: "Customer service" },
];

export interface User {
  id: string; name: string; avatar: string | null; role: 1 | 2 | 3 | 4; role_name: string;
  company_id: string | null; branch_id: string | null; email?: string; phone?: string | null; city?: string | null;
  created_at?: string; banned?: boolean; review_count?: number;
}
export interface Summary {
  rating: number | null; count: number; criteria: Record<Criteria, number | null>; distribution: Record<string, number>;
}
export interface ResponseStats { reviews: number; answered: number; response_rate: number | null; avg_response_hours: number | null }
export interface Branch { id: string; company_id: string; name: string; email: string | null; phone: string | null; address: string | null; visits: number; summary?: Summary }
export interface Company {
  id: string; name: string; email: string; phone: string | null; description: string; website: string | null;
  social_links: string | null; logo: string | null; category: number | null; category_name: string | null;
  address: string | null; created_at: string; visits: number; verified: boolean; rating: number | null; review_count: number;
}
export interface CompanyDetail extends Company { summary: Summary; responses: ResponseStats; branches: Branch[]; can_manage: boolean }
export interface Reply { id: string; description: string; created_at: string; author: User | null }
export interface Review {
  id: string; user_id: string; company_id: string; branch_id: string | null; branch_name?: string | null; title: string | null;
  description: string; rating: number; criteria: Record<Criteria, number>; tags: string[]; is_anonymous: boolean;
  date_of_experience: string | null; created_at: string; author: { id?: string; name: string; avatar: string | null; city?: string | null };
  likes: number; liked: boolean; responses: Reply[]; company?: { id: string; name: string; logo: string | null } | null;
}
export interface Category { id: number; name: string; icon: string | null }

export class ApiError extends Error {
  constructor(message: string, public status: number, public details?: Record<string, string[]>) { super(message); }
}

const TOKEN = "yadra.token";
const KIND = "yadra.kind";
let memory: { token: string | null; kind: string | null } = { token: null, kind: null };
export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN); } catch { return memory.token; } },
  kind: () => { try { return localStorage.getItem(KIND); } catch { return memory.kind; } },
  set: (t: string | null, kind: "user" | "guest" = "user") => {
    memory = { token: t, kind: t ? kind : null };
    try {
      if (t) { localStorage.setItem(TOKEN, t); localStorage.setItem(KIND, kind); }
      else { localStorage.removeItem(TOKEN); localStorage.removeItem(KIND); }
    } catch { /* storage blocked: keep the in-memory copy */ }
  },
};

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${path}`, {
    method: options.method ?? (options.body ? "POST" : "GET"),
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status, data.details);
  return data as T;
}

export const fmtRating = (r: number | null | undefined) => (r == null ? "–" : r.toFixed(1));
export const fmtDate = (iso: string) => new Date(iso + (iso.endsWith("Z") ? "" : "Z")).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
export const timeAgo = (iso: string) => {
  const s = (Date.now() - new Date(iso + (iso.endsWith("Z") ? "" : "Z")).getTime()) / 1000;
  const units: [number, string][] = [[31536000, "year"], [2592000, "month"], [86400, "day"], [3600, "hour"], [60, "minute"]];
  for (const [sec, name] of units) if (s >= sec) { const n = Math.floor(s / sec); return `${n} ${name}${n > 1 ? "s" : ""} ago`; }
  return "just now";
};
