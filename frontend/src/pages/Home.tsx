import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Scale, Search, ShieldCheck, Users } from "lucide-react";
import { api, type Category, type Company } from "../api";
import { CompanyCard } from "../components";
import { PageLoader } from "../ui";

export default function Home() {
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const nav = useNavigate();
  useEffect(() => {
    api<{ companies: Company[] }>("/companies?sort=rating").then((r) => setCompanies(r.companies));
    api<{ categories: Category[] }>("/categories").then((r) => setCategories(r.categories));
  }, []);

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-teal-500 px-6 py-14 text-white sm:px-12">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="relative max-w-2xl">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">Rated on five criteria, moderated by people</span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Know a company before you trust it.</h1>
          <p className="mt-3 text-lg text-teal-50">Read honest reviews on product quality, price, delivery, ease of use and customer service, and see how companies answer.</p>
          <form onSubmit={(e) => { e.preventDefault(); nav(`/companies?q=${encodeURIComponent(q)}`); }} className="mt-6 flex max-w-lg gap-2 rounded-2xl bg-white p-1.5 shadow-lg">
            <Search className="ml-2 mt-2.5 h-5 w-5 shrink-0 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent px-1 text-slate-900 outline-none" placeholder="Search a company, e.g. Atlas Bank" aria-label="Search" />
            <button className="btn-primary">Search</button>
          </form>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Browse by category</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => <Link key={c.id} to={`/companies?category=${c.id}`} className="chip px-4 py-2 text-sm hover:border-brand-500 hover:text-brand-700">{c.name}</Link>)}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-lg font-semibold">Top rated companies</h2>
          <Link to="/companies" className="flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline dark:text-brand-500">See all<ArrowRight className="h-4 w-4" /></Link>
        </div>
        {companies ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{companies.slice(0, 6).map((c) => <CompanyCard key={c.id} c={c} />)}</div>
        ) : <PageLoader />}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Scale, title: "Five criteria, not one star", text: "Every review scores quality, price, delivery, ease of use and service, so you see where a company shines and where it struggles." },
          { icon: ShieldCheck, title: "Moderated, not censored", text: "Companies can report a review, but only an independent moderator can remove it after checking the report." },
          { icon: Users, title: "Companies answer publicly", text: "Businesses reply under each review; their response rate and response time are shown on their page." },
        ].map((f) => (
          <div key={f.title} className="card p-6">
            <f.icon className="h-6 w-6 text-brand-600" />
            <h3 className="mt-3 font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
