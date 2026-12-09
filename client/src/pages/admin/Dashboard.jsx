import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import api, { errMsg } from '../../api/axios';
import AdminTabs from './AdminTabs';

// Animate dashboard numbers when their values change.
function CountUp({ to, prefix = '' }) {
  const [v, setV] = useState(0);

  useEffect(() => {
    const c = animate(0, to, {
      duration: 1,
      onUpdate: (x) => setV(Math.round(x)),
    });

    return () => c.stop();
  }, [to]);

  return <>{prefix}{v.toLocaleString('en-IN')}</>;
}

// Reusable card for displaying dashboard statistics.
const Stat = ({ label, children }) => (
  <div className='glass p-5'>
    <p className='text-slate-400 text-sm'>{label}</p>
    <p className='text-3xl font-extrabold mt-1'>{children}</p>
  </div>
);

const tip = {
  contentStyle: {
    background: '#0f172a',
    border: '1px solid rgba(255,255,255,.1)',
    borderRadius: 12,
  },
};

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');

  // Fetch dashboard statistics and handle API errors.
  useEffect(() => {
    api.get('/admin/stats')
      .then((r) => setD(r.data))
      .catch((e) => setErr(errMsg(e)));
  }, []);

  return (
    <div className='max-w-6xl mx-auto px-4 py-10'>
      <AdminTabs />
      {err && <p className='text-rose-300 mb-4'>{err}</p>}

      {!d ? (
        <div className='grid md:grid-cols-4 gap-4'>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className='skeleton h-24' />
          ))}
        </div>
      ) : (
        <>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
            <Stat label='Total bookings'>
              <CountUp to={d.totalBookings} />
            </Stat>

            <Stat label='Revenue'>
              <CountUp to={d.revenue} prefix='₹' />
            </Stat>

            <Stat label='Upcoming'>
              <CountUp to={d.upcoming} />
            </Stat>

            <Stat label='Customers'>
              <CountUp to={d.customers} />
            </Stat>
          </div>

          <div className='grid lg:grid-cols-2 gap-6 mt-6'>
            <div className='glass p-5'>
              <h3 className='font-bold mb-3'>
                Bookings, last 14 days
              </h3>

              <div className='h-64'>
                <ResponsiveContainer>
                  <LineChart data={d.series}>
                    <CartesianGrid stroke='rgba(255,255,255,.08)' />
                    <XAxis dataKey='date' stroke='#94a3b8' fontSize={12} />
                    <YAxis allowDecimals={false} stroke='#94a3b8' fontSize={12} />
                    <Tooltip {...tip} />
                    <Line
                      type='monotone'
                      dataKey='bookings'
                      stroke='#a78bfa'
                      strokeWidth={3}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className='glass p-5'>
              <h3 className='font-bold mb-3'>
                Popular services
              </h3>

              <div className='h-64'>
                <ResponsiveContainer>
                  <BarChart data={d.popular}>
                    <CartesianGrid stroke='rgba(255,255,255,.08)' />
                    <XAxis dataKey='name' stroke='#94a3b8' fontSize={11} />
                    <YAxis allowDecimals={false} stroke='#94a3b8' fontSize={12} />
                    <Tooltip {...tip} />
                    <Bar
                      dataKey='count'
                      fill='#d946ef'
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}