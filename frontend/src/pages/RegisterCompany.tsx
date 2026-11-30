import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { api, ApiError, type Category } from "../api";
import { Field } from "../ui";

const EMPTY = { name: "", contact_name: "", email: "", admin_email: "", phone: "", website: "", description: "", category: "", address: "", social_links: "" };

export default function RegisterCompany() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ categories: Category[] }>("/categories").then((r) => setCategories(r.categories)); }, []);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErrors({}); setError("");
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() === "" ? null : v.trim()]));
    try { await api("/companies/registrations", { body: { ...body, category: Number(form.category) } }); setDone(true); }
    catch (err) { if (err instanceof ApiError) { setErrors(err.details ?? {}); setError(err.message); } }
    finally { setBusy(false); }
  };

  if (done) return (
    <div className="card mx-auto max-w-lg p-10 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-brand-600" />
      <h1 className="mt-4 text-xl font-semibold">Request received</h1>
      <p className="mt-2 text-sm text-slate-500">A Yadra administrator will check your company. Once approved, a company-admin account is created for {form.admin_email} so you can reply to reviews and follow your analytics.</p>
      <Link to="/" className="btn-primary mt-6">Back to Yadra</Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">List your company on Yadra</h1>
      <p className="mt-1 text-sm text-slate-500">Get a verified page, reply to customers publicly and see what they value. Requests are reviewed by an administrator.</p>
      <form onSubmit={submit} className="card mt-6 grid gap-4 p-6 sm:grid-cols-2">
        <Field label="Company name" error={errors.name?.[0]}><input required value={form.name} onChange={set("name")} className="input" /></Field>
        <Field label="Category" error={errors.category?.[0]}>
          <select required value={form.category} onChange={set("category")} className="input"><option value="">Choose…</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </Field>
        <Field label="Your name" error={errors.contact_name?.[0]}><input value={form.contact_name} onChange={set("contact_name")} className="input" /></Field>
        <Field label="Phone" error={errors.phone?.[0]}><input value={form.phone} onChange={set("phone")} className="input" placeholder="+213 …" /></Field>
        <Field label="Public contact email" error={errors.email?.[0]}><input type="email" required value={form.email} onChange={set("email")} className="input" /></Field>
        <Field label="Admin account email" error={errors.admin_email?.[0]}><input type="email" required value={form.admin_email} onChange={set("admin_email")} className="input" /></Field>
        <Field label="Website" error={errors.website?.[0]}><input type="url" value={form.website} onChange={set("website")} className="input" placeholder="https://" /></Field>
        <Field label="Social profile" error={errors.social_links?.[0]}><input value={form.social_links} onChange={set("social_links")} className="input" placeholder="https://" /></Field>
        <div className="sm:col-span-2"><Field label="Address" error={errors.address?.[0]}><input value={form.address} onChange={set("address")} className="input" /></Field></div>
        <div className="sm:col-span-2"><Field label="Description" error={errors.description?.[0]}><textarea required rows={4} value={form.description} onChange={set("description")} className="input" placeholder="What does your company do? (10+ characters)" /></Field></div>
        {error && <p className="text-sm text-rose-600 sm:col-span-2">{error}</p>}
        <button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? "Sending…" : "Send request"}</button>
      </form>
    </div>
  );
}
