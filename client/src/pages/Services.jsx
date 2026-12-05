import { useEffect, useState } from 'react';
import api from '../api/axios';
import ServiceCard from '../components/ServiceCard';

export default function Services() {
  const [services, setServices] = useState(null);

  // Fetch all available services from the backend when the page loads.
  useEffect(() => {
    api.get('/services')
      .then((r) => setServices(r.data))
      .catch(() => setServices([]));
  }, []);

  return (
    <div className='max-w-6xl mx-auto px-4 py-10'>
      <h2 className='text-3xl font-extrabold mb-6'>
        Our services
      </h2>

      <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-6'>
        {services === null
          ? Array.from({ length: 6 }, (_, i) => (
              <div key={i} className='skeleton h-52' />
            ))
          : services.map((s) => (
              <ServiceCard key={s._id} s={s} />
            ))}
      </div>

      {services?.length === 0 && (
        <p className='text-slate-400'>No services yet.</p>
      )}
    </div>
  );
}
