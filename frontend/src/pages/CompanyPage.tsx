import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Clock, Globe, Mail, MapPin, MessageSquareReply, PenLine, Phone } from "lucide-react";
import { api, ApiError, CRITERIA, type Company, type CompanyDetail, type Criteria, type Review } from "../api";
import { useAuth } from "../auth";
import { CompanyCard, ReviewCard } from "../components";
import { Empty, Field, Modal, Monogram, PageLoader, RatingBadge, StarInput, SummaryPanel, Verified, cx, useToast } from "../ui";

type Ratings = Record<"general_rating" | Criteria, number>;
const EMPTY: Ratings = { general_rating: 0, product_quality: 0, price: 0, delivery_speed: 0, ease_of_use: 0, customer_service: 0 };

function ReviewForm({ company, onDone }: { company: CompanyDetail; onDone: (r: Review) => void }) {
  const toast = useToast();
  const [ratings, setRatings] = useState<Ratings>(EMPTY);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [branch, setBranch] = useState("");
  const [date, setDate] = useState("");
  const [tags, setTags] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);
  const complete = Object.values(ratings).every((v) => v > 0) && content.trim().length >= 10;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const r = await api<{ review: Review }>("/reviews", {
        body: {
          company_id: company.id, branch_id: branch || null, title: title || null, content, rating: ratings,
          date_of_experience: date || null, is_anonymous: anonymous,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 5),
        },
      });
      toast("Thanks! Your review is published.");
      onDone(r.review);
    } catch (err) {
      if (err instanceof ApiError) { setErrors(err.details ?? {}); toast(err.message, "error"); }
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-2 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
        <StarInput label="Overall" value={ratings.general_rating} onChange={(v) => setRatings({ ...ratings, general_rating: v })} />
        <div className="h-px bg-slate-200 dark:bg-slate-700" />
        {CRITERIA.map((c) => <StarInput key={c.key} label={c.label} value={ratings[c.key]} onChange={(v) => setRatings({ ...ratings, [c.key]: v })} />)}
      </div>
      {company.branches.length > 0 && (
        <Field label="Branch (optional)">
          <select value={branch} onChange={(e) => setBranch(e.target.value)} className="input">
            <option value="">The company in general</option>
            {company.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
      )}
      <Field label="Title (optional)"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" maxLength={120} placeholder="Sum it up in a few words" /></Field>
      <Field label="Your experience" error={errors.content?.[0]}>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={5} className="input" placeholder="What happened? What was good, what could be better?" />
        <span className="mt-1 block text-right text-xs text-slate-500">{content.trim().length}/2000 · at least 10 characters</span>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of experience" error={errors.date_of_experience?.[0]}><input type="date" value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} className="input" /></Field>
        <Field label="Tags (comma separated)"><input value={tags} onChange={(e) => setTags(e.target.value)} className="input" placeholder="fast delivery, support" /></Field>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="accent-brand-600" />Publish anonymously</label>
      <button className="btn-primary w-full" disabled={!complete || busy}>{busy ? "Publishing…" : "Publish review"}</button>
    </form>
  );
}

export default function CompanyPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [suggestions, setSuggestions] = useState<Company[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [sort, setSort] = useState("recent");
  const [stars, setStars] = useState(0);
  const [branch, setBranch] = useState("");
  const [writing, setWriting] = useState(false);

  const loadCompany = useCallback(() => {
    api<{ company: CompanyDetail }>(`/companies/${id}`).then((r) => setCompany(r.company)).catch(() => setNotFound(true));
  }, [id]);
  useEffect(() => {
    setCompany(null); setNotFound(false);
    loadCompany();
    api<{ companies: Company[] }>(`/companies/${id}/suggestions`).then((r) => setSuggestions(r.companies)).catch(() => {});
  }, [id, loadCompany]);
  useEffect(() => {
    const qs = new URLSearchParams({ sort, ...(stars && { stars: String(stars) }), ...(branch && { branch_id: branch }) });
    api<{ reviews: Review[] }>(`/companies/${id}/reviews?${qs}`).then((r) => setReviews(r.reviews));
  }, [id, sort, stars, branch, user]);

  if (notFound) return <Empty title="This company does not exist or was removed"><Link to="/companies" className="text-brand-700 underline">Browse companies</Link></Empty>;
  if (!company) return <PageLoader />;

  const alreadyReviewed = !!user && !!reviews?.some((r) => r.user_id === user.id);
  const canReview = !user || user.role === 2 || user.role === 1;
  const startReview = () => (user ? setWriting(true) : nav("/login", { state: { from: `/companies/${company.id}` } }));
  const updateReview = (rid: string, r: Review | null) => {
    setReviews((list) => (r ? list!.map((x) => (x.id === rid ? r : x)) : list!.filter((x) => x.id !== rid)));
    if (!r) loadCompany();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-6">
        <section className="card p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <Monogram name={company.name} src={company.logo} size={72} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{company.name}</h1>
                {company.verified && <span className="chip border-brand-500 text-brand-700"><Verified />Verified</span>}
              </div>
              <div className="mt-1 text-sm text-slate-500">{company.category_name}</div>
              <p className="mt-3 text-slate-700 dark:text-slate-300">{company.description}</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                {company.website && <a href={company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-brand-700"><Globe className="h-4 w-4" />Website</a>}
                <span className="flex items-center gap-1.5"><Mail className="h-4 w-4" />{company.email}</span>
                {company.phone && <span className="flex items-center gap-1.5"><Phone className="h-4 w-4" />{company.phone}</span>}
                {company.address && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{company.address}</span>}
              </div>
            </div>
            {canReview && (
              <button onClick={startReview} disabled={alreadyReviewed} className="btn-primary shrink-0" title={alreadyReviewed ? "You already reviewed this company" : undefined}>
                <PenLine className="h-4 w-4" />{alreadyReviewed ? "Reviewed" : "Write a review"}
              </button>
            )}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 font-semibold">Rating summary</h2>
          <SummaryPanel summary={company.summary} />
          <div className="mt-6 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2 dark:border-slate-800">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400"><MessageSquareReply className="h-4 w-4 text-brand-600" />
              Replied to <b className="text-slate-900 dark:text-white">{company.responses.response_rate == null ? "–" : `${Math.round(company.responses.response_rate * 100)}%`}</b> of reviews</div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400"><Clock className="h-4 w-4 text-brand-600" />
              Typically replies within <b className="text-slate-900 dark:text-white">{company.responses.avg_response_hours == null ? "–" : company.responses.avg_response_hours < 24 ? `${Math.round(company.responses.avg_response_hours)} h` : `${Math.round(company.responses.avg_response_hours / 24)} days`}</b></div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto font-semibold">Reviews</h2>
            {company.branches.length > 0 && (
              <select value={branch} onChange={(e) => setBranch(e.target.value)} className="input w-auto py-1.5" aria-label="Branch">
                <option value="">All branches</option>
                {company.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            )}
            <div className="flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
              {[0, 5, 4, 3, 2, 1].map((s) => (
                <button key={s} onClick={() => setStars(s)} className={cx("rounded-lg px-2.5 py-1 text-xs font-medium", stars === s ? "bg-brand-600 text-white" : "text-slate-600 dark:text-slate-300")}>{s ? `${s}★` : "All"}</button>
              ))}
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto py-1.5" aria-label="Sort reviews">
              <option value="recent">Most recent</option><option value="helpful">Most helpful</option><option value="highest">Highest rated</option><option value="lowest">Lowest rated</option>
            </select>
          </div>
          {!reviews ? <PageLoader /> : reviews.length === 0 ? <Empty title="No reviews match">Be the first to share your experience.</Empty> : (
            reviews.map((r) => <ReviewCard key={r.id} review={r} onChange={(n) => updateReview(r.id, n)} />)
          )}
        </section>
      </div>

      <aside className="space-y-6">
        {company.branches.length > 0 && (
          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold">Branches</h3>
            <ul className="space-y-3">
              {company.branches.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-2 text-sm">
                  <button onClick={() => setBranch(b.id)} className="truncate text-left hover:text-brand-700">{b.name.replace(`${company.name} - `, "")}</button>
                  <RatingBadge value={b.summary?.rating ?? null} className="min-w-9 px-1.5 py-0.5 text-xs" />
                </li>
              ))}
            </ul>
          </div>
        )}
        {suggestions.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-semibold">People also looked at</h3>
            <div className="space-y-3">{suggestions.map((c) => <CompanyCard key={c.id} c={c} />)}</div>
          </div>
        )}
      </aside>

      <Modal open={writing} onClose={() => setWriting(false)} title={`Review ${company.name}`} wide>
        <ReviewForm company={company} onDone={(r) => { setWriting(false); setReviews((l) => [r, ...(l ?? [])]); loadCompany(); }} />
      </Modal>
    </div>
  );
}
