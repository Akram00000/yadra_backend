import { useState } from "react";
import { Link } from "react-router-dom";
import { Flag, MessageSquareReply, ThumbsUp, Trash2 } from "lucide-react";
import { api, ApiError, CRITERIA, fmtDate, timeAgo, type Company, type Review } from "./api";
import { useAuth } from "./auth";
import { Modal, Monogram, RatingBadge, Stars, Verified, cx, useToast } from "./ui";

export function CompanyCard({ c }: { c: Company }) {
  return (
    <Link to={`/companies/${c.id}`} className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-3">
        <Monogram name={c.name} src={c.logo} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5"><span className="truncate font-semibold group-hover:text-brand-700 dark:group-hover:text-brand-500">{c.name}</span>{c.verified && <Verified />}</div>
          <div className="text-xs text-slate-500">{c.category_name}</div>
        </div>
        <RatingBadge value={c.rating} />
      </div>
      <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{c.description}</p>
      <div className="mt-auto flex items-center gap-2 text-xs text-slate-500"><Stars value={c.rating} size={14} /><span>{c.review_count} reviews</span></div>
    </Link>
  );
}

export function ReviewCard({ review, onChange, showCompany, staffOf }: {
  review: Review; onChange: (r: Review | null) => void; showCompany?: boolean; staffOf?: string | null;
}) {
  const { user } = useAuth();
  const toast = useToast();
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState("");
  const [flagOpen, setFlagOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const isStaff = !!user && (user.role === 3 ? user.company_id === review.company_id : user.role === 4 && !!review.branch_id && user.branch_id === review.branch_id);
  const canReply = isStaff || (user && user.id === review.user_id);
  const canFlag = isStaff || user?.role === 1;
  const canDelete = user && (user.id === review.user_id || user.role === 1);
  void staffOf;

  const like = async () => {
    if (!user) return toast("Sign in to mark reviews as helpful", "error");
    try {
      const r = await api<{ liked: boolean; likes: number }>(`/reviews/${review.id}/like`, { method: "POST" });
      onChange({ ...review, liked: r.liked, likes: r.likes });
    } catch (e) { toast((e as Error).message, "error"); }
  };
  const sendReply = async () => {
    setBusy(true);
    try {
      const r = await api<{ review: Review }>(`/reviews/${review.id}/responses`, { body: { description: reply } });
      onChange(r.review); setReply(""); setReplying(false); toast("Reply published");
    } catch (e) { toast((e as Error).message, "error"); } finally { setBusy(false); }
  };
  const sendFlag = async () => {
    setBusy(true);
    try {
      await api(`/reviews/${review.id}/flag`, { body: { reason } });
      setFlagOpen(false); setReason(""); toast("Review reported to the moderators");
    } catch (e) { toast(e instanceof ApiError ? e.message : "Could not flag", "error"); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!confirm("Delete this review?")) return;
    try { await api(`/reviews/${review.id}`, { method: "DELETE" }); onChange(null); toast("Review deleted"); }
    catch (e) { toast((e as Error).message, "error"); }
  };

  return (
    <article className="card p-5">
      {showCompany && review.company && (
        <Link to={`/companies/${review.company.id}`} className="mb-3 flex items-center gap-2 text-sm font-medium hover:text-brand-700">
          <Monogram name={review.company.name} src={review.company.logo} size={24} />{review.company.name}
        </Link>
      )}
      <header className="flex items-start gap-3">
        <Monogram name={review.author.name} src={review.author.avatar} size={36} round />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium">{review.author.name}</div>
          <div className="text-xs text-slate-500">
            {review.author.city ? `${review.author.city} · ` : ""}{timeAgo(review.created_at)}{review.branch_name ? ` · ${review.branch_name}` : ""}
          </div>
        </div>
        <Stars value={review.rating} />
      </header>
      {review.title && <h3 className="mt-3 font-semibold">{review.title}</h3>}
      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">{review.description}</p>
      <details className="group mt-3 text-xs">
        <summary className="cursor-pointer select-none text-slate-500 hover:text-slate-700">Detailed ratings</summary>
        <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
          {CRITERIA.map((c) => <div key={c.key} className="flex justify-between gap-2"><span className="text-slate-500">{c.label}</span><span className="font-medium">{review.criteria[c.key]}/5</span></div>)}
        </div>
      </details>
      {(review.tags.length > 0 || review.date_of_experience) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {review.tags.map((t) => <span key={t} className="chip">#{t}</span>)}
          {review.date_of_experience && <span className="text-xs text-slate-500">Experience on {fmtDate(review.date_of_experience)}</span>}
        </div>
      )}
      {review.responses.map((r) => (
        <div key={r.id} className="mt-4 rounded-xl border-l-4 border-brand-500 bg-brand-50/60 p-3 dark:bg-brand-900/20">
          <div className="flex items-center gap-2 text-xs font-medium text-brand-900 dark:text-brand-100">
            <MessageSquareReply className="h-3.5 w-3.5" />{r.author?.name ?? "Company"} replied · {timeAgo(r.created_at)}
          </div>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{r.description}</p>
        </div>
      ))}
      <footer className="mt-4 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button onClick={like} className={cx("btn-ghost px-3 py-1.5", review.liked && "text-brand-700 dark:text-brand-500")} aria-pressed={review.liked}>
          <ThumbsUp className="h-4 w-4" fill={review.liked ? "currentColor" : "none"} />Helpful · {review.likes}
        </button>
        {canReply && <button onClick={() => setReplying(!replying)} className="btn-ghost px-3 py-1.5"><MessageSquareReply className="h-4 w-4" />Reply</button>}
        {canFlag && <button onClick={() => setFlagOpen(true)} className="btn-ghost px-3 py-1.5"><Flag className="h-4 w-4" />Flag</button>}
        {canDelete && <button onClick={remove} className="btn-ghost ml-auto px-3 py-1.5 text-rose-600"><Trash2 className="h-4 w-4" />Delete</button>}
      </footer>
      {replying && (
        <div className="mt-3 space-y-2">
          <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} className="input" placeholder="Write a public reply…" />
          <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setReplying(false)}>Cancel</button><button className="btn-primary" disabled={busy || reply.trim().length < 2} onClick={sendReply}>Publish reply</button></div>
        </div>
      )}
      <Modal open={flagOpen} onClose={() => setFlagOpen(false)} title="Report this review">
        <p className="mb-3 text-sm text-slate-500">Moderators will check the review against the guidelines. Explain what is wrong.</p>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={4} className="input" placeholder="e.g. This person was never our customer…" />
        <div className="mt-1 text-right text-xs text-slate-500">{reason.trim().length}/500</div>
        <div className="mt-3 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setFlagOpen(false)}>Cancel</button><button className="btn-danger" disabled={busy || reason.trim().length < 10} onClick={sendFlag}>Send report</button></div>
      </Modal>
    </article>
  );
}
