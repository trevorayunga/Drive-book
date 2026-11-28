import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { business } from '../config/business';
import { services } from '../config/services';
import { formatServicePrice } from '../lib/servicePrice';
import { getServicePrices } from '../services/servicePrices';

export default function Services() {
  const [prices, setPrices] = useState({});

  useEffect(() => {
    getServicePrices()
      .then(setPrices)
      .catch(() => setPrices({}));
  }, []);

  return (
    <section>
      <h1 className="text-2xl font-bold">Our services</h1>
      <p className="mt-2 text-slate-600">
        From everyday car hire to airport pickups, chauffeurs and cars for your special occasions.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <article key={s.id} className="flex flex-col rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold">{s.name}</h2>
            <p className="mt-2 flex-1 text-slate-700">{s.description}</p>
            <p className="mt-3 text-sm font-medium text-slate-600">
              {formatServicePrice(prices[s.id], s.price)}
            </p>
            <Link
              to={s.requestable ? `/services/request?service=${s.id}` : '/cars'}
              className="mt-4 rounded bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-blue-500"
            >
              {s.requestable ? 'Request this service' : 'Browse cars'}
            </Link>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-lg bg-amber-50 p-4 text-sm text-slate-700">
        {'Prices for these services are agreed by phone. Call '}
        <a href={`tel:${business.phone.replace(/\s/g, '')}`} className="text-blue-600 underline">
          {business.phone}
        </a>
        {' or send a request and we will call you.'}
      </div>
    </section>
  );
}