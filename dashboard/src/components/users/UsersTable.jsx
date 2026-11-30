import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Ban } from "lucide-react";
import { api, invalidate, useApi } from "../../api";

const ROLE_LABELS = { 1: "Admin", 2: "Customer", 3: "Company admin", 4: "Branch admin" };
const EMPTY = { name: "", email: "", role: 2, company_id: "" };

const UsersTable = () => {
  const { data, loading, error } = useApi("/moderation/users");
  const { data: companiesData } = useApi("/admin/companies");
  const [searchTerm, setSearchTerm] = useState("");
  const [userFilter, setUserFilter] = useState("customers");
  const [sortByReviews, setSortByReviews] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState(EMPTY);
  const [created, setCreated] = useState(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(null);

  const term = searchTerm.toLowerCase();
  let users = (data?.users ?? [])
    .filter((u) => (userFilter === "others" ? u.role !== 2 : u.role === 2))
    .filter((u) => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term));
  if (sortByReviews) users = [...users].sort((a, b) => b.review_count - a.review_count);

  const handleBanUser = async (user) => {
    setBusy(user.id);
    try {
      await api(`/moderation/users/${user.id}/ban`, { body: { banned: !user.banned } });
      invalidate();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(null);
    }
  };

  const handleAddUser = async () => {
    setFormError("");
    try {
      const r = await api("/admin/users", {
        body: { ...newUser, role: Number(newUser.role), company_id: newUser.company_id || null },
      });
      setCreated(r.account);
      setIsAddModalOpen(false);
      setNewUser(EMPTY);
      invalidate();
    } catch (e) {
      const details = e.details ? Object.values(e.details).flat().join(" ") : "";
      setFormError(`${e.message}${details ? `: ${details}` : ""}`);
    }
  };

  const needsCompany = Number(newUser.role) === 3 || Number(newUser.role) === 4;

  return (
    <motion.div
      className="bg-[#C1DCDC] bg-opacity-50 backdrop-blur-md shadow-lg rounded-xl p-6 border border-gray-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex flex-wrap gap-3 justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center bg-gray-200 rounded-lg p-1">
            {[["customers", "Customers"], ["others", "Staff & admins"]].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setUserFilter(key)}
                className={`px-3 py-1 rounded-md mr-1 ${userFilter === key ? "bg-gray-900 text-white" : "text-gray-700"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-gray-900 text-white px-4 py-2 rounded-lg shadow hover:bg-gray-600"
          >
            Add User
          </button>
          <div className="relative">
            <input
              type="text"
              placeholder="Search users..."
              className="bg-gray-900 text-white placeholder-gray-100 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 text-gray-100" size={18} />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error.message}</p>}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-700">
          <thead>
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Email</th>
              {userFilter !== "others" ? (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">
                  Reviews
                  <button onClick={() => setSortByReviews(!sortByReviews)} className="ml-2 text-blue-500 hover:text-blue-700">
                    {sortByReviews ? "Unsort" : "Sort"}
                  </button>
                </th>
              ) : (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Role</th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">City</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {loading && !data && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-600">Loading users…</td></tr>
            )}
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {userFilter !== "others" ? user.review_count : ROLE_LABELS[user.role]}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{user.city ?? "–"}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      user.banned ? "bg-red-700 text-red-100" : "bg-green-700 text-green-100"
                    }`}
                  >
                    {user.banned ? "Banned" : "Active"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {user.role !== 1 && (
                    <button
                      disabled={busy === user.id}
                      onClick={() => handleBanUser(user)}
                      className="text-red-500 hover:text-red-700 flex items-center"
                    >
                      <Ban className="mr-1" size={16} />
                      {user.banned ? "Unban" : "Ban"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-4">Add New User</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full p-2 border rounded"
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="w-full p-2 border rounded"
              >
                {Object.entries(ROLE_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
              {needsCompany && (
                <select
                  value={newUser.company_id}
                  onChange={(e) => setNewUser({ ...newUser, company_id: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="">Choose the company…</option>
                  {(companiesData?.companies ?? []).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
              {formError && <p className="text-sm text-red-600">{formError}</p>}
              <p className="text-xs text-gray-500">A random password is generated and shown once after creation.</p>
              <button onClick={handleAddUser} className="bg-gray-900 text-white px-4 py-2 rounded-lg">Add</button>
              <button onClick={() => setIsAddModalOpen(false)} className="bg-red-700 text-white px-4 py-2 rounded-lg ml-2">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {created && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-2">Account created</h3>
            <p className="text-sm text-gray-600 mb-4">Share these credentials securely; the password is shown only once.</p>
            <div className="rounded bg-gray-100 p-3 font-mono text-sm">
              <div>{created.email}</div>
              <div>{created.password}</div>
            </div>
            <div className="mt-4 flex justify-end">
              <button className="bg-gray-900 text-white px-4 py-2 rounded" onClick={() => setCreated(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default UsersTable;
