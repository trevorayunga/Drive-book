import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { STATUSES } from '../../lib/serviceRequest';
import {
  getAllServiceRequests,
  setServiceRequestStatus,
} from '../../services/serviceRequests';

export default function ManageServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getAllServiceRequests()
      .then((list) => setRequests([...list].sort((a, b) => b.date.localeCompare(a.date))))
      .catch(() => setError('Could not load service requests.'))
      .finally(() => setLoading(false));
  }, []);

  const changeStatus = async (request, status) => {
    setError('');
    try {
      await setServiceRequestStatus(request.id, status);
      setRequests((prev) => prev.map((r) => (r.id === request.id ? { ...r, status } : r)));
    } catch {
      setError('Could not update the request. Please try again.');
    }
  };

  const visible = filter === 'all' ? requests : requests.filter((r) => r.status === filter);
  const newCount = requests.filter((r) => r.status === 'new').length;

  return (
    <section>
      <Link to="/staff-ymca" className="text-sm text-blue-600 underline">
        Back to dashboard
      </Link>
      <div className="mt-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Service requests</h1>
        <label className="text-sm">
          <span className="mr-2">Status</span>
          <select
            name="statusFilter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2 py-1 capitalize"
          >
            <option value="all">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!loading && !error && (
        <p className="mt-1 text-sm text-slate-600">
          {`${newCount} new request${newCount === 1 ? '' : 's'}`}
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 text-red-600">
          {error}
        </p>
      )}
      {loading && <p className="mt-4">Loading requests...</p>}
      {!loading && !error && visible.length === 0 && <p className="mt-4">No requests found.</p>}

      <ul className="mt-6 space-y-3">
        {visible.map((r) => (
          <li key={r.id} className="rounded-lg bg-white p-4 shadow">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{r.serviceName}</p>
                <p className="text-sm text-slate-600">
                  {`${r.userName} · ${r.date}${r.time ? ` at ${r.time}` : ''}`}
                </p>
                <p className="text-sm text-slate-600">
                  {`${r.pickup}${r.destination ? ` to ${r.destination}` : ''} · ${r.passengers} passenger${r.passengers === 1 ? '' : 's'}`}
                </p>
                <p className="text-sm">
                  <a href={`tel:${r.phone}`} className="text-blue-600 underline">
                    {r.phone}
                  </a>
                </p>
                {r.message && (
                  <p className="mt-1 text-sm text-slate-700">{`Message: ${r.message}`}</p>
                )}
              </div>
              <select
                name={`status-${r.id}`}
                aria-label={`Status for ${r.userName}, ${r.serviceName}`}
                value={r.status}
                onChange={(e) => changeStatus(r, e.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-sm capitalize"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}