import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { BadgeCheck, Loader2, Star, X } from "lucide-react";
import { CRITERIA, fmtRating, type Criteria, type Summary } from "./api";

export function cx(...c: (string | false | null | undefined)[]) { return c.filter(Boolean).join(" "); }

const PALETTE = ["bg-teal-600", "bg-indigo-600", "bg-amber-600", "bg-rose-600", "bg-sky-600", "bg-violet-600", "bg-emerald-600", "bg-orange-600"];
function hash(s: string) { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }

export function Monogram({ name, src, size = 48, round = false }: { name: string; src?: string | null; size?: number; round?: boolean }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  const radius = round ? "rounded-full" : "rounded-xl";
  if (src) return <img src={src} alt="" width={size} height={size} className={cx(radius, "object-cover")} style={{ width: size, height: size }} />;
  return (
    <div className={cx(radius, PALETTE[hash(name) % PALETTE.length], "grid shrink-0 place-items-center font-semibold text-white")}
      style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden>{initials}</div>
  );
}

export function Stars({ value, size = 16 }: { value: number | null; size?: number }) {
  const v = value ?? 0;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${fmtRating(value)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, v - i + 1));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star className="absolute text-slate-300 dark:text-slate-700" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="text-amber-400" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function StarInput({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-slate-600 dark:text-slate-300">{label}</span>
      <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} star${i > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(i)} onClick={() => onChange(i)} className="p-0.5">
            <Star className={cx("h-6 w-6 transition", (hover || value) >= i ? "text-amber-400" : "text-slate-300 dark:text-slate-700")} fill="currentColor" strokeWidth={0} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function RatingBadge({ value, className }: { value: number | null; className?: string }) {
  const tone = value == null ? "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
    : value >= 4 ? "bg-emerald-600 text-white" : value >= 3 ? "bg-amber-500 text-white" : "bg-rose-600 text-white";
  return <span className={cx("inline-flex min-w-11 items-center justify-center rounded-lg px-2 py-1 text-sm font-semibold", tone, className)}>{fmtRating(value)}</span>;
}

export function Verified() {
  return <BadgeCheck className="h-5 w-5 text-brand-600" aria-label="Verified company" />;
}

export function SummaryPanel({ summary }: { summary: Summary }) {
  const total = summary.count || 1;
  return (
    <div className="grid gap-6 sm:grid-cols-[auto_1fr_1fr]">
      <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-6 py-4 dark:bg-slate-800/60">
        <div className="text-5xl font-bold tracking-tight">{fmtRating(summary.rating)}</div>
        <Stars value={summary.rating} size={18} />
        <div className="mt-1 text-xs text-slate-500">{summary.count} review{summary.count === 1 ? "" : "s"}</div>
      </div>
      <div className="space-y-1.5">
        {[5, 4, 3, 2, 1].map((s) => {
          const n = summary.distribution[String(s)] ?? 0;
          return (
            <div key={s} className="flex items-center gap-2 text-xs">
              <span className="w-3 text-slate-500">{s}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${(n / total) * 100}%` }} />
              </div>
              <span className="w-6 text-right tabular-nums text-slate-500">{n}</span>
            </div>
          );
        })}
      </div>
      <CriteriaBars values={summary.criteria} />
    </div>
  );
}

export function CriteriaBars({ values }: { values: Record<Criteria, number | null> }) {
  return (
    <div className="space-y-2">
      {CRITERIA.map(({ key, label }) => (
        <div key={key}>
          <div className="flex justify-between text-xs"><span className="text-slate-600 dark:text-slate-300">{label}</span><span className="font-medium tabular-nums">{fmtRating(values[key])}</span></div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${((values[key] ?? 0) / 5) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cx("h-5 w-5 animate-spin text-brand-600", className)} />;
}

export function PageLoader() {
  return <div className="grid min-h-[40vh] place-items-center"><Spinner className="h-8 w-8" /></div>;
}

export function Empty({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      {icon && <div className="text-slate-400">{icon}</div>}
      <div className="font-medium">{title}</div>
      {children && <div className="text-sm text-slate-500">{children}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal aria-label={title} onClick={(e) => e.stopPropagation()}
        className={cx("card max-h-[92vh] w-full overflow-y-auto rounded-b-none p-6 sm:rounded-2xl", wide ? "sm:max-w-2xl" : "sm:max-w-lg")}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="btn-ghost -m-2 p-2" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

type Toast = { id: number; text: string; tone: "ok" | "error" };
const ToastCtx = createContext<(text: string, tone?: "ok" | "error") => void>(() => {});
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: "ok" | "error" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={cx("pointer-events-auto rounded-xl px-4 py-2 text-sm font-medium text-white shadow-lg", t.tone === "ok" ? "bg-slate-900 dark:bg-slate-700" : "bg-rose-600")}>{t.text}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

export function Kpi({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between text-sm text-slate-500">{label}{icon}</div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}
