import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios';
import AdminTabs from './AdminTabs';

export default function ManageBookings() {
  const [list, setList] = useState(null);
  const [status, setStatus] = useState('');

  // Fetch bookings, apply the selected status filter, and handle API errors.
  const load = () =>
    api.get('/admin/bookings', {
      params: status ? { status } : {},
    })
    .then((r) => setList(r.data))
    .catch((e) => {
      setList([]);
      toast.error(errMsg(e));
    });

  useEffect(() => {
    load();
  }, [status]); // eslint-disable-line

  // Update a booking's status from the admin panel.
  const change = async (id, value) => {
    try {
      await api.patch(`/admin/bookings/${id}/status`, {
        status: value,
      });

      toast.success('Status updated');
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className='max-w-6xl mx-auto px-4 py-10'>
      <AdminTabs />

      <select
        className='input max-w-xs mb-4'
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value=''>All statuses</option>
        <option value='confirmed'>Confirmed</option>
        <option value='completed'>Completed</option>
        <option value='cancelled'>Cancelled</option>
      </select>

      <div className='glass overflow-x-auto'>
        <table className='w-full text-sm text-left'>
          <thead className='text-slate-400'>
            <tr>
              <th className='p-3'>Customer</th>
              <th className='p-3'>Service</th>
              <th className='p-3'>When</th>
              <th className='p-3'>Amount</th>
              <th className='p-3'>Payment</th>
              <th className='p-3'>Status</th>
            </tr>
          </thead>

          <tbody>
            {list === null && (
              <tr>
                <td className='p-3' colSpan={6}>
                  Loading...
                </td>
              </tr>
            )}

            {list?.map((b) => (
              <tr
                key={b._id}
                className='border-t border-white/10'
              >
                <td className='p-3'>
                  {b.user?.name}
                  <br />
                  <span className='text-slate-400 text-xs'>
                    {b.user?.email}
                  </span>
                </td>

                <td className='p-3'>{b.service?.name}</td>

                <td className='p-3'>
                  {b.date} {b.startTime}
                </td>

                <td className='p-3'>₹{b.price}</td>
                <td className='p-3'>{b.paymentStatus || 'unpaid'}</td>

                <td className='p-3'>
                  <select
                    className='input py-1!'
                    value={b.status}
                    onChange={(e) => change(b._id, e.target.value)}
                  >
                    <option value='confirmed'>confirmed</option>
                    <option value='completed'>completed</option>
                    <option value='cancelled'>cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}