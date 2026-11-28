import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getRequestableServices } from '../config/services';
import { useAuth } from '../context/AuthContext';
import { normalizePhone } from '../lib/phone';
import { validateServiceRequest } from '../lib/serviceRequest';
import { createServiceRequest } from '../services/serviceRequests';

const inputClass = 'mt-1 block w-full rounded border border-slate-300 px-3 py-2';

export default function ServiceRequest() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const options = getRequestableServices();
  const wanted = params.get('service');

  const [values, setValues] = useState({
    service: options.some((s) => s.id === wanted) ? wanted : '',
    date: '',
    time: '',
    pickup: '',
    destination: '',
    passengers: '1',
    phone: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validateServiceRequest(values);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setSubmitting(true);
    const selected = options.find((s) => s.id === values.service);
    const phone = normalizePhone(values.phone);
    try {
      await createServiceRequest({
        userId: user.uid,
        userName: user.displayName || user.email,
        service: selected.id,
        serviceName: selected.name,
        date: values.date,
        time: values.time,
        pickup: values.pickup.trim(),
        destination: values.destination.trim(),
        passengers: Number(values.passengers),
        phone,
        message: values.message.trim(),
      });
      setSentTo(phone);
    } catch (err) {
      console.error('Service request failed:', err);
      setError(`Could not send your request (${err.code || 'unknown error'}). Please try again.`);
    } finally {
      setSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <section className="mx-auto max-w-md rounded-lg bg-white p-8 text-center shadow">
        <h1 className="text-2xl font-bold">Request sent</h1>
        <p role="status" className="mt-3 text-slate-700">
          {`We will call you on ${sentTo} to confirm the details and the price.`}
        </p>
        <div className="mt-6 flex justify-center gap-4 text-sm">
          <Link to="/services" className="text-blue-600 underline">
            Back to services
          </Link>
          <Link to="/cars" className="text-blue-600 underline">
            Browse cars
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Request a service</h1>
      <p className="mt-1 text-slate-600">
        Tell us what you need and we will call you with a price. Nothing is charged on this website.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-lg bg-white p-6 shadow">
        <label className="block text-sm font-medium">
          Service
          <select name="service" value={values.service} onChange={set('service')} className={inputClass}>
            <option value="">Select a service</option>
            {options.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          Date needed
          <input type="date" name="date" value={values.date} onChange={set('date')} className={inputClass} />
        </label>

        <label className="block text-sm font-medium">
          Time (optional)
          <input type="time" name="time" value={values.time} onChange={set('time')} className={inputClass} />
        </label>

        <label className="block text-sm font-medium">
          Pickup location
          <input type="text" name="pickup" value={values.pickup} onChange={set('pickup')} className={inputClass} />
        </label>

        <label className="block text-sm font-medium">
          Destination (optional)
          <input
            type="text"
            name="destination"
            value={values.destination}
            onChange={set('destination')}
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-medium">
          Number of passengers
          <input
            type="number"
            name="passengers"
            value={values.passengers}
            onChange={set('passengers')}
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-medium">
          Phone number
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            value={values.phone}
            onChange={set('phone')}
            placeholder="0712 345 678"
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-medium">
          Message (optional)
          <textarea
            name="message"
            value={values.message}
            onChange={set('message')}
            maxLength={500}
            rows={3}
            placeholder="Occasion, decorations, colours, flight number..."
            className={inputClass}
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {submitting ? 'Sending...' : 'Send request'}
        </button>
      </form>
    </section>
  );
}