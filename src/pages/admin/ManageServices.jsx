import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRequestableServices } from '../../config/services';
import { PRICE_UNITS, validateAmount } from '../../lib/servicePrice';
import { getServicePrices, setServicePrice } from '../../services/servicePrices';

function PriceRow({ service, initial }) {
  const [amount, setAmount] = useState(initial?.amount != null ? String(initial.amount) : '');
  const [unit, setUnit] = useState(initial?.unit || PRICE_UNITS[0]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const save = async () => {
    const problem = validateAmount(amount);
    if (problem) {
      setStatus({ type: 'error', text: problem });
      return;
    }
    setSaving(true);
    try {
      await setServicePrice(service.id, {
        amount: amount.trim() === '' ? null : Number(amount),
        unit,
      });
      setStatus({ type: 'ok', text: 'Saved' });
    } catch {
      setStatus({ type: 'error', text: 'Could not save. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <p className="font-semibold">{service.name}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-sm">KES</span>
        <input
          type="number"
          name={`amount-${service.id}`}
          min="1"
          aria-label={`Price for ${service.name}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Quote on request"
          className="w-40 rounded border border-slate-300 px-2 py-1 text-sm"
        />
        <select
          name={`unit-${service.id}`}
          aria-label={`Unit for ${service.name}`}
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
        >
          {PRICE_UNITS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          aria-label={`Save price for ${service.name}`}
          className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        {status.text && (
          <p
            role={status.type === 'error' ? 'alert' : 'status'}
            className={`text-sm ${status.type === 'error' ? 'text-red-600' : 'text-green-700'}`}
          >
            {status.text}
          </p>
        )}
      </div>
    </div>
  );
}

export default function ManageServices() {
  const [prices, setPrices] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    getServicePrices()
      .then(setPrices)
      .catch(() => {
        setPrices({});
        setLoadError('Could not load saved prices.');
      });
  }, []);

  if (!prices) return <p>Loading prices...</p>;

  return (
    <section>
      <Link to="/staff-ymca" className="text-sm text-blue-600 underline">
        Back to dashboard
      </Link>
      <h1 className="mt-2 text-2xl font-bold">Service prices</h1>
      <p className="mt-1 text-slate-600">
        Set the guide price customers see on the Services page. Leave the amount blank to show
        &quot;Quote on request&quot;.
      </p>

      {loadError && (
        <p role="alert" className="mt-4 text-red-600">
          {loadError}
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {getRequestableServices().map((s) => (
          <li key={s.id} className="rounded-lg bg-white p-4 shadow">
            <PriceRow service={s} initial={prices[s.id]} />
          </li>
        ))}
      </ul>
    </section>
  );
}