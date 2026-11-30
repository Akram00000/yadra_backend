import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Flag, Filter, ExternalLink, Trash2 } from "lucide-react";
import { api, invalidate, useApi } from "../../api";

const PAGE = 15;
const CRITERIA = [
  ["product_quality", "Product Quality"],
  ["price", "Price"],
  ["delivery_speed", "Delivery Speed"],
  ["customer_service", "Customer Service"],
  ["ease_of_use", "Ease of Use"],
];

const StarRating = ({ rating }) => (
  <div className="flex" aria-label={`${rating} out of 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span key={star} className={`text-xl ${star <= rating ? "text-yellow-500" : "text-gray-300"}`}>★</span>
    ))}
  </div>
);

/** Reviews moderation: companies' reports land here; the admin removes the review or dismisses the report. */
const ReviewsTable = () => {
  const { data, loading, error } = useApi("/admin/reviews");
  const [searchTerm, setSearchTerm] = useState("");
  const [showOnlyFlagged, setShowOnlyFlagged] = useState(false);
  const [page, setPage] = useState(0);
  const [moderating, setModerating] = useState(null);
  const [busy, setBusy] = useState(false);

  const term = searchTerm.toLowerCase();
  const filteredReviews = (data?.reviews ?? []).filter(
    (review) =>
      (review.name.toLowerCase().includes(term) ||
        (review.company ?? "").toLowerCase().includes(term) ||
        review.feedback.toLowerCase().includes(term)) &&
      (!showOnlyFlagged || review.flags.length > 0)
  );
  // Flagged reviews first, so the moderation queue is always on top.
  filteredReviews.sort((a, b) => (b.flags.length > 0) - (a.flags.length > 0));
  const pages = Math.max(1, Math.ceil(filteredReviews.length / PAGE));
  const visible = filteredReviews.slice(page * PAGE, page * PAGE + PAGE);

  const decide = async (review, uphold) => {
    setBusy(true);
    try {
      // One decision settles every pending report on the review.
      await api(`/moderation/flags/${review.flags[0].id}/decision`, { body: { uphold } });
      if (!uphold) {
        for (const f of review.flags.slice(1)) await api(`/moderation/flags/${f.id}/decision`, { body: { uphold: false } });
      }
      setModerating(null);
      invalidate();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  const removeReview = async (review) => {
    if (!confirm(`Remove this review by ${review.name}? It will no longer be shown.`)) return;
    try {
      await api(`/reviews/${review.id}`, { method: "DELETE" });
      invalidate();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <motion.div
      className="bg-[#C1DCDC] bg-opacity-50 backdrop-blur-md shadow-lg rounded-xl p-6 border border-gray-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Reviews Management</h2>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search reviews..."
              className="bg-gray-900 text-white placeholder-gray-100 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
            />
            <Search className="absolute left-3 top-2.5 text-gray-100" size={18} />
          </div>
          <button
            onClick={() => {
              setShowOnlyFlagged(!showOnlyFlagged);
              setPage(0);
            }}
            className={`p-2 rounded-full transition-colors ${
              showOnlyFlagged ? "bg-red-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
            title={showOnlyFlagged ? "Show All Reviews" : "Show Only Flagged Reviews"}
          >
            <Filter size={20} />
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead>
            <tr>
              {["Name", "Date", ...CRITERIA.map(([, l]) => l), "Company", "Feedback", "Actions"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide divide-gray-700">
            {loading && !data && (
              <tr><td colSpan={10} className="px-6 py-8 text-center text-sm text-gray-600">Loading reviews…</td></tr>
            )}
            {visible.map((review) => (
              <motion.tr
                key={review.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className={review.flags.length ? "bg-red-50" : ""}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{review.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{review.date}</td>
                {CRITERIA.map(([key]) => (
                  <td key={key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    <StarRating rating={review.criteria[key]} />
                  </td>
                ))}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{review.company}</td>
                <td className="px-6 py-4 text-sm text-gray-800 min-w-72">{review.feedback}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                  <div className="flex space-x-3">
                    {review.flags.length > 0 && (
                      <button
                        onClick={() => setModerating(review)}
                        className="flex items-center gap-1 text-red-500 hover:text-red-600"
                        title="Review the reports"
                      >
                        <Flag size={18} fill="currentColor" />
                        <span className="text-xs font-semibold">{review.flags.length}</span>
                      </button>
                    )}
                    <a
                      href={`/companies/${review.company_id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-500 hover:text-blue-600"
                      title="Open on the public site"
                    >
                      <ExternalLink size={18} />
                    </a>
                    <button onClick={() => removeReview(review)} className="text-gray-400 hover:text-red-500" title="Remove review">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-gray-700">
        <span>{filteredReviews.length} reviews</span>
        <div className="flex items-center gap-2">
          <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded bg-white/60 px-3 py-1 disabled:opacity-40">
            Previous
          </button>
          <span>{page + 1} / {pages}</span>
          <button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)} className="rounded bg-white/60 px-3 py-1 disabled:opacity-40">
            Next
          </button>
        </div>
      </div>

      {moderating && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-black bg-opacity-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg">
            <h3 className="text-lg font-semibold text-gray-900">Reports on this review</h3>
            <blockquote className="mt-3 rounded bg-gray-100 p-3 text-sm text-gray-800">
              “{moderating.feedback}” — {moderating.name}, about {moderating.company}
            </blockquote>
            <ul className="mt-4 space-y-2">
              {moderating.flags.map((f) => (
                <li key={f.id} className="rounded border border-red-200 bg-red-50 p-3 text-sm">
                  <div className="text-xs text-gray-500">{f.flagged_at?.slice(0, 10)}</div>
                  {f.description}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button onClick={() => setModerating(null)} className="bg-gray-300 text-gray-700 rounded-md px-4 py-2">Cancel</button>
              <button disabled={busy} onClick={() => decide(moderating, false)} className="bg-gray-900 text-white rounded-md px-4 py-2">
                Keep review
              </button>
              <button disabled={busy} onClick={() => decide(moderating, true)} className="bg-red-700 text-white rounded-md px-4 py-2">
                Remove review
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ReviewsTable;
