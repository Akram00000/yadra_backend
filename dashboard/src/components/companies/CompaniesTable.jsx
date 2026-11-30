import { motion } from "framer-motion";
import { Search, ChevronDown, BadgeCheck, ExternalLink, Trash2 } from "lucide-react";
import { useState } from "react";
import { api, invalidate, useApi } from "../../api";

const CompaniesTable = () => {
  const { data, loading, error } = useApi("/admin/companies");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedBranch, setExpandedBranch] = useState(null);
  const [busy, setBusy] = useState(null);
  const companies = data?.companies ?? [];
  const term = searchTerm.toLowerCase();
  const filteredCompanies = companies.filter(
    (c) => c.name.toLowerCase().includes(term) || (c.category_name ?? "").toLowerCase().includes(term)
  );

  const run = async (id, fn) => {
    setBusy(id);
    try {
      await fn();
      invalidate();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(null);
    }
  };
  const toggleVerified = (c) =>
    run(c.id, () => api(`/companies/${c.id}/verify`, { body: { verified: !c.verified } }));
  const removeCompany = (c) =>
    confirm(`Remove ${c.name} from the platform? Its page and reviews will be hidden.`) &&
    run(c.id, () => api(`/companies/${c.id}`, { method: "DELETE" }));
  const removeBranch = (b) =>
    confirm(`Remove the branch ${b.name}?`) && run(b.id, () => api(`/companies/branches/${b.id}`, { method: "DELETE" }));

  return (
    <motion.div
      className="bg-[#C1DCDC] bg-opacity-50 backdrop-blur-md shadow-lg rounded-xl p-6 border border-gray-300 mb-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Registered Companies ({companies.length})</h2>
        <div className="relative">
          <input
            type="text"
            placeholder="Search companies..."
            className="bg-gray-900 text-white placeholder-gray-100 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setSearchTerm(e.target.value)}
            value={searchTerm}
          />
          <Search className="absolute left-3 top-2.5 text-gray-100" size={18} />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead>
            <tr>
              {["Name", "Branches", "Category", "Address", "Rating", "Status", "Joined", "Actions"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-700">
            {loading && !data && (
              <tr><td colSpan={8} className="px-6 py-8 text-center text-sm text-gray-600">Loading companies…</td></tr>
            )}
            {filteredCompanies.map((company) => (
              <motion.tr key={company.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  <a href={`/companies/${company.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    {company.name}<ExternalLink size={12} />
                  </a>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {company.branches.length === 0 ? (
                    <span className="text-gray-500">No branches</span>
                  ) : (
                    <div className="relative">
                      <button
                        onClick={() => setExpandedBranch(expandedBranch === company.id ? null : company.id)}
                        className="flex items-center text-blue-600 hover:text-blue-800"
                      >
                        {company.branches.length} branch{company.branches.length > 1 ? "es" : ""} <ChevronDown className="ml-2" size={18} />
                      </button>
                      {expandedBranch === company.id && (
                        <div className="absolute bg-white border rounded shadow-md mt-2 w-80 z-10">
                          {company.branches.map((branch) => (
                            <div key={branch.id} className="flex justify-between items-center gap-3 px-4 py-2 hover:bg-gray-100">
                              <span className="truncate">{branch.name}</span>
                              <span className="text-sm text-gray-500 whitespace-nowrap">{branch.reviews} reviews</span>
                              <button disabled={busy === branch.id} onClick={() => removeBranch(branch)} className="text-red-600 hover:text-red-800">
                                Remove
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{company.category_name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{company.address}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {company.rating ?? "–"} <span className="text-gray-500">({company.review_count})</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    disabled={busy === company.id}
                    onClick={() => toggleVerified(company)}
                    title={company.verified ? "Click to remove the verified badge" : "Click to verify"}
                    className={`inline-flex items-center gap-1 font-bold text-sm shadow-lg px-2 py-1 rounded-lg ${
                      company.verified ? "bg-green-500 text-green-100" : "bg-gray-400 text-white"
                    }`}
                  >
                    {company.verified && <BadgeCheck size={14} />}
                    {company.verified ? "Verified" : "Not verified"}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{company.created_at?.slice(0, 10)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button disabled={busy === company.id} onClick={() => removeCompany(company)} className="text-red-600 hover:text-red-800" title="Remove company">
                    <Trash2 size={18} />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default CompaniesTable;
