import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Building2, ShieldCheck, Store, UserRound } from "lucide-react";
import { ApiError } from "../api";
import { useAuth } from "../auth";
import { Field, useToast } from "../ui";
import { Logo } from "../Layout";

const DEMO = [
  { email: "user@yadra.demo", label: "Reviewer", hint: "write, like and reply to reviews", icon: UserRound },
  { email: "company@yadra.demo", label: "Company admin", hint: "Nexa Mobile: reply, flag, analytics", icon: Building2 },
  { email: "branch@yadra.demo", label: "Branch admin", hint: "Nexa Mobile - Oran branch", icon: Store },
  { email: "admin@yadra.demo", label: "Platform admin", hint: "moderation and the admin dashboard", icon: ShieldCheck },
];
const DEMO_PASSWORD = "Demo1234";

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[1fr_320px]">
      <div className="card p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
      <DemoAccounts />
    </div>
  );
}

function DemoAccounts() {
  const { login } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const use = async (email: string) => {
    try {
      const u = await login(email, DEMO_PASSWORD);
      toast(`Signed in as ${u.name}`);
      if (u.role === 1) window.location.assign("/dashboard/");
      else nav(u.role === 3 || u.role === 4 ? "/business" : "/companies");
    } catch (e) { toast((e as Error).message, "error"); }
  };
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold">Try a demo account</div>
      {DEMO.map((d) => (
        <button key={d.email} onClick={() => use(d.email)} className="card flex w-full items-start gap-3 p-4 text-left transition hover:border-brand-500">
          <d.icon className="mt-0.5 h-5 w-5 text-brand-600" />
          <span><span className="block text-sm font-medium">{d.label}</span><span className="block text-xs text-slate-500">{d.hint}</span></span>
        </button>
      ))}
      <p className="text-xs text-slate-500">All demo accounts use the password <code>{DEMO_PASSWORD}</code>. Data resets when the demo server restarts.</p>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const u = await login(email, password);
      if (u.role === 1) window.location.assign("/dashboard/");
      else nav((loc.state as { from?: string })?.from ?? (u.role === 3 || u.role === 4 ? "/business" : "/"));
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to write reviews and follow companies.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email"><input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="input" /></Field>
        <Field label="Password"><input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" /></Field>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <p className="text-center text-sm text-slate-500">New here? <Link to="/register" className="font-medium text-brand-700 hover:underline">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", city: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErrors({}); setError("");
    try { await register({ ...form, city: form.city || undefined }); nav("/companies"); }
    catch (err) { if (err instanceof ApiError) { setErrors(err.details ?? {}); setError(err.message); } }
    finally { setBusy(false); }
  };
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  return (
    <AuthShell title="Create your account" subtitle="Reviews are public; you can publish them anonymously.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name" error={errors.name?.[0]}><input required value={form.name} onChange={set("name")} className="input" /></Field>
        <Field label="Email" error={errors.email?.[0]}><input type="email" required autoComplete="username" value={form.email} onChange={set("email")} className="input" /></Field>
        <Field label="Password" error={errors.password?.[0]}><input type="password" required autoComplete="new-password" value={form.password} onChange={set("password")} className="input" placeholder="8+ characters including a number" /></Field>
        <Field label="City (optional)"><input value={form.city} onChange={set("city")} className="input" /></Field>
        {error && !Object.keys(errors).length && <p className="text-sm text-rose-600">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
        <p className="text-center text-sm text-slate-500">Already a member? <Link to="/login" className="font-medium text-brand-700 hover:underline">Sign in</Link></p>
      </form>
    </AuthShell>
  );
}
