import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, ExternalLink, MessageSquareReply, Star, Tags } from "lucide-react";
import { CartesianGrid, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, CRITERIA, fmtRating, type Branch, type Company, type ResponseStats, type Review, type Summary } from "../api";
import { useAuth } from "../auth";
import { ReviewCard } from "../components";
import { Empty, Kpi, PageLoader, RatingBadge, SummaryPanel } from "../ui";

interface Dash {
  company: Company; summary: Summary; responses: ResponseStats; branches: (Branch & { summary: Summary })[];
  rating_per_month: { month: string; rating: number | null; count: number }[]; top_tags: { tag: string; count: number }[]; unanswered: Review[];
}

const monthLabel = (m: string) => new Date(`${m}-01T00:00:00`).toLocaleDateString(undefined, { month: "short" });

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<Dash | null>(null);
  const load = () => api<Dash>(`/analytics/company/${user!.company_id}`).then(setData);
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!data) return <PageLoader />;
  const radar = CRITERIA.map((c) => ({ criterion: c.label, value: data.summary.criteria[c.key] ?? 0 }));
  const trend = data.rating_per_month.map((m) => ({ ...m, label: monthLabel(m.month) }));
  const scope = user!.role === 4 ? data.branches[0]?.name ?? "Your branch" : data.company.name;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-sm text-slate-500">Business dashboard</div>
          <h1 className="text-2xl font-bold tracking-tight">{scope}</h1>
        </div>
        <Link to={`/companies/${data.company.id}`} className="btn-outline"><ExternalLink className="h-4 w-4" />Public page</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Average rating" icon={<Star className="h-4 w-4 text-amber-400" />} value={fmtRating(data.summary.rating)} hint={`${data.summary.count} reviews`} />
        <Kpi label="Response rate" icon={<MessageSquareReply className="h-4 w-4 text-brand-600" />} value={data.responses.response_rate == null ? "–" : `${Math.round(data.responses.response_rate * 100)}%`} hint={`${data.responses.answered} of ${data.responses.reviews} answered`} />
        <Kpi label="Avg. time to reply" icon={<Clock className="h-4 w-4 text-brand-600" />} value={data.responses.avg_response_hours == null ? "–" : `${Math.round(data.responses.avg_response_hours)} h`} />
        <Kpi label="Waiting for a reply" icon={<MessageSquareReply className="h-4 w-4 text-rose-500" />} value={data.unanswered.length} hint="most recent unanswered reviews" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 font-semibold">Rating over the last 12 months</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis dataKey="label" fontSize={12} />
                <YAxis domain={[1, 5]} fontSize={12} />
                <Tooltip formatter={(v) => [v, "Average rating"]} />
                <Line type="monotone" dataKey="rating" stroke="#0d9488" strokeWidth={3} connectNulls dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-semibold">Strengths and weaknesses</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <RadarChart data={radar} outerRadius="72%">
                <PolarGrid stroke="#94a3b855" />
                <PolarAngleAxis dataKey="criterion" fontSize={11} />
                <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke="#0d9488" fill="#14b8a6" fillOpacity={0.35} />
                <Tooltip formatter={(v: number) => v.toFixed(2)} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          <h2 className="font-semibold">Reviews waiting for your reply</h2>
          {data.unanswered.length === 0 ? <Empty title="You are all caught up">Every review has a reply.</Empty> :
            data.unanswered.map((r) => <ReviewCard key={r.id} review={r} onChange={() => load()} />)}
        </section>
        <aside className="space-y-6">
          <div className="card p-5"><h3 className="mb-4 text-sm font-semibold">Rating breakdown</h3><SummaryPanelCompact summary={data.summary} /></div>
          {data.branches.length > 0 && (
            <div className="card p-5">
              <h3 className="mb-3 text-sm font-semibold">Branches</h3>
              <ul className="space-y-3">{data.branches.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate">{b.name.replace(`${data.company.name} - `, "")}<span className="ml-1 text-xs text-slate-500">({b.summary.count})</span></span>
                  <RatingBadge value={b.summary.rating} className="min-w-9 px-1.5 py-0.5 text-xs" />
                </li>))}
              </ul>
            </div>
          )}
          {data.top_tags.length > 0 && (
            <div className="card p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Tags className="h-4 w-4" />What customers mention</h3>
              <div className="flex flex-wrap gap-1.5">{data.top_tags.map((t) => <span key={t.tag} className="chip">#{t.tag} · {t.count}</span>)}</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function SummaryPanelCompact({ summary }: { summary: Summary }) {
  return <div className="[&>div]:grid-cols-1"><SummaryPanel summary={summary} /></div>;
}
