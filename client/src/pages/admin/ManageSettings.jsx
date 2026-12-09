import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios';
import AdminTabs from './AdminTabs';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ManageSettings() {
  const [s, setS] = useState(null);

  // Load current business settings from the backend.
  useEffect(() => {
    api.get('/admin/settings')
      .then((r) => setS(r.data))
      .catch((e) => toast.error(errMsg(e)));
  }, []);

  // Toggle a weekday in the closed days list.
  const toggleDay = (d) =>
    setS({
      ...s,
      closedDays: s.closedDays.includes(d)
        ? s.closedDays.filter((x) => x !== d)
        : [...s.closedDays, d],
    });

  // Save updated business settings to the backend.
  const save = async (e) => {
    e.preventDefault();

    try {
      await api.put('/admin/settings', {
        openTime: s.openTime,
        closeTime: s.closeTime,
        slotLengthMins: Number(s.slotLengthMins),
        closedDays: s.closedDays,
      });

      toast.success('Settings saved');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className='max-w-6xl mx-auto px-4 py-10'>
      <AdminTabs />

      {!s ? (
        <div className='skeleton h-64 max-w-xl' />
      ) : (
        <form onSubmit={save} className='glass p-6 max-w-xl space-y-5'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm text-slate-300 mb-1'>
                Opening time
              </label>
              <input
                className='input'
                type='time'
                value={s.openTime}
                onChange={(e) => setS({ ...s, openTime: e.target.value })}
              />
            </div>

            <div>
              <label className='block text-sm text-slate-300 mb-1'>
                Closing time
              </label>
              <input
                className='input'
                type='time'
                value={s.closeTime}
                onChange={(e) => setS({ ...s, closeTime: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className='block text-sm text-slate-300 mb-1'>
              Slot length
            </label>
            <select
              className='input'
              value={s.slotLengthMins}
              onChange={(e) => setS({ ...s, slotLengthMins: e.target.value })}
            >
              {[30, 45, 60, 90, 120].map((m) => (
                <option key={m} value={m}>
                  {m} minutes
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className='text-sm text-slate-300 mb-2'>
              Closed days (tap to toggle)
            </p>

            <div className='flex flex-wrap gap-2'>
              {days.map((d, i) => (
                <button
                  type='button'
                  key={d}
                  onClick={() => toggleDay(i)}
                  className={`px-4 py-2 rounded-full text-sm border ${
                    s.closedDays.includes(i)
                      ? 'bg-rose-500/30 border-rose-400'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <p className='text-xs text-amber-300'>
            Changing the slot duration will not delete existing bookings, but their
            booked times may not align with the newly generated slots. Please review
            carefully before changing this setting when real bookings exist.
          </p>

          <button className='btn btn-primary'>Save settings</button>
        </form>
      )}
    </div>
  );
}