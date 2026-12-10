import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/axios';
import { loadRazorpay } from '../utils/razorpay';

const badge = {
  confirmed: 'bg-emerald-500/20 text-emerald-300',
  completed: 'bg-sky-500/20 text-sky-300',
  cancelled: 'bg-rose-500/20 text-rose-300',
};

export default function MyBookings() {
  const [list, setList] = useState(null);

  const load = () =>
    api.get('/bookings/mine').then((r) => setList(r.data)).catch(() => setList([]));

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      toast.success('Booking cancelled');
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const pay = async (b) => {
    try {
      if (!(await loadRazorpay())) return toast.error('Could not load the payment window');

      const { data } = await api.post('/payments/order', { bookingId: b._id });

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: 'ELARA',
        description: b.service?.name,
        theme: { color: '#8b5cf6' },
        handler: async (resp) => {
          try {
            await api.post('/payments/verify', { bookingId: b._id, ...resp });
            toast.success('Payment successful!');
            load();
          } catch (e) {
            toast.error(errMsg(e));
          }
        },
      });

      rzp.open();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className='max-w-3xl mx-auto px-4 py-10'>
      <h2 className='text-3xl font-extrabold mb-6'>My bookings</h2>

      {list === null && <div className='skeleton h-32' />}

      {list?.length === 0 && (
        <p className='text-slate-400'>No bookings yet. Pick a service to get started.</p>
      )}

      <div className='space-y-3'>
        {list?.map((b) => (
          <div key={b._id} className='glass p-5 flex flex-wrap items-center justify-between gap-4'>
            <div>
              <p className='font-bold'>{b.service?.icon} {b.service?.name}</p>
              <p className='text-slate-400 text-sm'>{b.date} at {b.startTime} - Rs {b.price}</p>
            </div>

            <div className='flex items-center gap-3'>
              <span className={`text-xs px-3 py-1 rounded-full ${badge[b.status]}`}>{b.status}</span>

              {b.paymentStatus === 'paid' && (
                <span className='text-xs px-3 py-1 rounded-full bg-violet-500/20 text-violet-300'>
                  paid
                </span>
              )}

              {b.status === 'confirmed' && b.paymentStatus !== 'paid' && (
                <button className='btn btn-primary text-sm py-1.5!' onClick={() => pay(b)}>
                  Pay now
                </button>
              )}

              {b.status === 'confirmed' && b.paymentStatus !== 'paid' && (
                <button className='text-sm text-rose-300 hover:underline' onClick={() => cancel(b._id)}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}