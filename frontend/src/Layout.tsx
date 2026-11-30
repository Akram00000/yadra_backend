import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Building2, LayoutDashboard, LogOut, Menu, Moon, Search, ShieldCheck, Sun, UserRound, X } from "lucide-react";
import { useAuth } from "./auth";
import { Monogram, cx } from "./ui";

function useTheme() {
  const [dark, setDark] = useState(() => {
    try { const s = localStorage.getItem("yadra.theme"); if (s) return s === "dark"; } catch { /* ignore */ }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("yadra.theme", dark ? "dark" : "light"); } catch { /* ignore */ }
  }, [dark]);
  return [dark, setDark] as const;
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
        <svg viewBox="0 0 32 32" className="h-5 w-5"><path d="M9 9l7 8 7-8M16 17v7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span className="text-lg">Yadra</span>
    </Link>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [dark, setDark] = useTheme();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);

  const links = [
    { to: "/companies", label: "Companies", icon: Building2, show: true },
    { to: "/business", label: "Business dashboard", icon: LayoutDashboard, show: !!user && (user.role === 3 || user.role === 4) },
  ].filter((l) => l.show);
  const isAdmin = user?.role === 1;

  const search = (e: React.FormEvent) => { e.preventDefault(); nav(`/companies?q=${encodeURIComponent(q.trim())}`); };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Logo />
          <form onSubmit={search} className="relative ml-2 hidden max-w-sm flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search companies…" className="input pl-9" aria-label="Search companies" />
          </form>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => cx("btn-ghost", isActive && "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white")}>
                <l.icon className="h-4 w-4" />{l.label}
              </NavLink>
            ))}
            {isAdmin && <a href="/dashboard/" className="btn-ghost"><ShieldCheck className="h-4 w-4" />Admin dashboard</a>}
            <button className="btn-ghost px-2" onClick={() => setDark(!dark)} aria-label="Toggle dark mode">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            {user ? (
              <div className="ml-1 flex items-center gap-1">
                <NavLink to="/account" className="btn-ghost px-2"><Monogram name={user.name} src={user.avatar} size={28} round /><span className="max-w-32 truncate">{user.name}</span></NavLink>
                <button className="btn-ghost px-2" onClick={logout} aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Sign in</Link>
                <Link to="/register" className="btn-primary">Join Yadra</Link>
              </>
            )}
          </nav>
          <button className="btn-ghost ml-auto px-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <div className="border-t border-slate-200 px-4 py-3 md:hidden dark:border-slate-800">
            <form onSubmit={search} className="mb-3"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search companies…" className="input" /></form>
            <div className="flex flex-col gap-1">
              {links.map((l) => <NavLink key={l.to} to={l.to} className="btn-ghost justify-start"><l.icon className="h-4 w-4" />{l.label}</NavLink>)}
              {isAdmin && <a href="/dashboard/" className="btn-ghost justify-start"><ShieldCheck className="h-4 w-4" />Admin dashboard</a>}
              {user ? (
                <>
                  <NavLink to="/account" className="btn-ghost justify-start"><UserRound className="h-4 w-4" />My account</NavLink>
                  <button onClick={logout} className="btn-ghost justify-start"><LogOut className="h-4 w-4" />Sign out</button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2"><Link to="/login" className="btn-outline">Sign in</Link><Link to="/register" className="btn-primary">Join</Link></div>
              )}
              <button className="btn-ghost justify-start" onClick={() => setDark(!dark)}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{dark ? "Light mode" : "Dark mode"}</button>
            </div>
          </div>
        )}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8"><Outlet /></main>
      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
          <span>Yadra · honest reviews, moderated by the community. Demo data is fictional.</span>
          <Link to="/register-company" className="hover:text-brand-600">List your company →</Link>
        </div>
      </footer>
    </div>
  );
}
