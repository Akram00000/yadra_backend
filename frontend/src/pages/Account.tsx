import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquareText } from "lucide-react";
import { api, ApiError, type Review, type User } from "../api";
import { useAuth } from "../auth";
import { ReviewCard } from "../components";
import { Empty, Field, Monogram, PageLoader, useToast } from "../ui";

export default function Account() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [form, setForm] = useState({ name: user!.name, city: user!.city ?? "", phone: user!.phone ?? "" });
  const [pw, setPw] = useState({ current_password: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  useEffect(() => { api<{ reviews: Review[] }>("/reviews/mine").then((r) => setReviews(r.reviews)); }, []);

  const save = async (body: Record<string, unknown>, done: string) => {
    setErrors({});
    try { await api<{ user: User }>("/auth/me", { method: "PATCH", body }); await refresh(); toast(done); return true; }
    catch (e) { if (e instanceof ApiError) { setErrors(e.details ?? {}); toast(e.message, "error"); } return false; }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-6">
        <div className="card p-6 text-center">
          <div className="flex justify-center"><Monogram name={user!.name} src={user!.avatar} size={72} round /></div>
          <div className="mt-3 font-semibold">{user!.name}</div>
          <div className="text-sm text-slate-500">{user!.email}</div>
          <div className="mt-2 text-xs text-slate-500">{reviews ? `${reviews.length} review${reviews.length === 1 ? "" : "s"}` : ""}</div>
        </div>
        <form className="card space-y-3 p-6" onSubmit={(e) => { e.preventDefault(); save({ name: form.name, city: form.city || null, phone: form.phone || null }, "Profile saved"); }}>
          <h2 className="font-semibold">Profile</h2>
          <Field label="Name" error={errors.name?.[0]}><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></Field>
          <Field label="City"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input" /></Field>
          <Field label="Phone" error={errors.phone?.[0]}><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" /></Field>
          <button className="btn-primary w-full">Save</button>
        </form>
        <form className="card space-y-3 p-6" onSubmit={async (e) => { e.preventDefault(); if (await save(pw, "Password changed")) setPw({ current_password: "", password: "" }); }}>
          <h2 className="font-semibold">Password</h2>
          <Field label="Current password" error={errors.current_password?.[0]}><input type="password" autoComplete="current-password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} className="input" /></Field>
          <Field label="New password" error={errors.password?.[0]}><input type="password" autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} className="input" /></Field>
          <button className="btn-outline w-full" disabled={!pw.current_password || !pw.password}>Change password</button>
        </form>
      </aside>
      <section className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">My reviews</h1>
        {!reviews ? <PageLoader /> : reviews.length === 0 ? (
          <Empty icon={<MessageSquareText className="h-8 w-8" />} title="You have not written any review yet"><Link to="/companies" className="text-brand-700 underline">Find a company to review</Link></Empty>
        ) : reviews.map((r) => (
          <ReviewCard key={r.id} review={r} showCompany onChange={(n) => setReviews((l) => (n ? l!.map((x) => (x.id === r.id ? n : x)) : l!.filter((x) => x.id !== r.id)))} />
        ))}
      </section>
    </div>
  );
}
