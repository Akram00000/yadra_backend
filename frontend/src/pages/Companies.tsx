import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import { api, type Category, type Company } from "../api";
import { CompanyCard } from "../components";
import { Empty, PageLoader, cx } from "../ui";

export default function Companies() {
  const [params, setParams] = useSearchParams();
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "rating";
  const verified = params.get("verified") === "1";

  useEffect(() => { api<{ categories: Category[] }>("/categories").then((r) => setCategories(r.categories)); }, []);
  useEffect(() => {
    setCompanies(null);
    const qs = new URLSearchParams({ sort, ...(q && { q }), ...(category && { category }), ...(verified && { verified: "1" }) });
    api<{ companies: Company[] }>(`/companies?${qs}`).then((r) => setCompanies(r.companies));
  }, [q, category, sort, verified]);

  const set = (k: string, v: string) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p); };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">{q ? `Results for “${q}”` : "All companies"}</h1>
        <p className="text-sm text-slate-500">{companies ? `${companies.length} compan${companies.length === 1 ? "y" : "ies"}` : "Loading…"}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => set("category", "")} className={cx("chip px-3 py-1.5", !category && "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/30")}>All</button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => set("category", String(c.id))} className={cx("chip px-3 py-1.5", category === String(c.id) && "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/30")}>{c.name}</button>
        ))}
        <div className="ml-auto flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={verified} onChange={(e) => set("verified", e.target.checked ? "1" : "")} className="accent-brand-600" />Verified only</label>
          <select value={sort} onChange={(e) => set("sort", e.target.value)} className="input w-auto py-1.5" aria-label="Sort">
            <option value="rating">Best rated</option><option value="reviews">Most reviewed</option><option value="popular">Most visited</option><option value="name">Name</option>
          </select>
        </div>
      </div>
      {!companies ? <PageLoader /> : companies.length === 0 ? (
        <Empty icon={<SearchX className="h-8 w-8" />} title="No company matches your search">Try another name or remove a filter.</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{companies.map((c) => <CompanyCard key={c.id} c={c} />)}</div>
      )}
    </div>
  );
}
