import { useState } from "react";
import { motion } from "framer-motion";
import { api, invalidate, useApi } from "../../api";

const ValidationTable = () => {
  const { data, loading, error } = useApi("/companies/registrations?status=pending");
  const { data: cats } = useApi("/categories");
  const categories = Object.fromEntries((cats?.categories ?? []).map((c) => [c.id, c.name]));
  const requests = data?.registrations ?? [];
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState(false);

  const approveRequest = async (request) => {
    setBusy(true);
    try {
      const r = await api(`/companies/registrations/${request.id}/decision`, { body: { approve: true } });
      setCreated({ company: r.company.name, ...r.account });
      invalidate();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  const rejectRequest = async () => {
    if (!rejectionReason.trim()) {
      alert("Please provide a reason for rejection.");
      return;
    }
    setBusy(true);
    try {
      await api(`/companies/registrations/${selectedRequest.id}/decision`, {
        body: { approve: false, reason: rejectionReason },
      });
      setSelectedRequest(null);
      setRejectionReason("");
      invalidate();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      className="bg-[#C1DCDC] bg-opacity-50 backdrop-blur-md shadow-lg rounded-xl p-6 border border-gray-300 mb-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Validate Company Requests ({requests.length})</h2>
      {error && <p className="text-sm text-red-600">{error.message}</p>}
      {!loading && requests.length === 0 && (
        <p className="text-sm text-gray-700">
          No pending requests. Companies apply from the public site (“List your company”).
        </p>
      )}

      {requests.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead>
              <tr>
                {["Contact", "Website", "Company Name", "Email", "Admin email", "Phone", "Description", "Social Media", "Category", "Requested", "Actions"].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {requests.map((request) => (
                <motion.tr key={request.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.contact_name ?? "–"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500 underline">
                    {request.website ? <a href={request.website} target="_blank" rel="noreferrer">{request.website}</a> : "–"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{request.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{request.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{request.admin_email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{request.phone ?? "–"}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 min-w-64">{request.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    {request.social_links ? <a href={request.social_links} target="_blank" rel="noreferrer">Profile</a> : "–"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{categories[request.category] ?? "–"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{request.created_at?.slice(0, 10)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button disabled={busy} className="text-green-700 hover:text-green-800 mr-2" onClick={() => approveRequest(request)}>
                      Approve
                    </button>
                    <button disabled={busy} className="text-red-700 hover:text-red-800" onClick={() => setSelectedRequest(request)}>
                      Reject
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-lg font-semibold mb-4">Reject {selectedRequest.name}</h3>
            <textarea
              placeholder="Write your reason here..."
              className="w-full border rounded-lg p-3 mb-4"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            ></textarea>
            <div className="flex justify-end gap-4">
              <button className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300" onClick={() => setSelectedRequest(null)}>
                Cancel
              </button>
              <button disabled={busy} className="bg-red-800 text-white px-4 py-2 rounded hover:bg-red-700" onClick={rejectRequest}>
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approved: show the generated company-admin account once */}
      {created && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-lg font-semibold mb-2">{created.company} approved</h3>
            <p className="text-sm text-gray-600 mb-4">
              A company-admin account was created. Send these credentials to the company; the password is shown only once.
            </p>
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

export default ValidationTable;
