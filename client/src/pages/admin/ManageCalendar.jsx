
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api, { errMsg } from '../../api/axios';
import AdminTabs from './AdminTabs';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const monthLabel = (m) =>
  new Date(`${m}-01T00:00:00Z`).toLocaleString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

// Move to the previous or next month (delta is -1 or 1).
const shiftMonth = (m, delta) => {
  const [y, mo] = m.split('-').map(Number);
  const d = new Date(Date.UTC(y, mo - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

const cellClass = (d) => {
  if (!d.open && d.source === 'special') return 'border-rose-400/70 bg-rose-500/20';
  if (d.open && d.source === 'special') return 'border-emerald-400/70 bg-emerald-500/15';
  if (!d.open) return 'border-white/10 bg-white/5 opacity-50';
  return 'border-white/10 bg-white/5 hover:border-violet-400';
};

const statusText = (d) => {
  if (d.open && d.source === 'special') return 'Open (special opening)';
  if (d.open) return 'Open';
  if (d.source === 'special') return 'Closed (special closure)';
  return 'Closed (weekly off)';
};

function Stat({ label, value }) {
  return (
    <div className='glass p-4'>
      <p className='text-slate-400 text-xs'>{label}</p>
      <p className='text-2xl font-extrabold mt-1'>{value}</p>
    </div>
  );
}

export default function ManageCalendar() {
  const today = new Date().toLocaleDateString('en-CA');

  const [month, setMonth] = useState(today.slice(0, 7));
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(today);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  // Load the calendar of the chosen month from the backend.
  const load = useCallback(
    (m) =>
      api
        .get('/admin/calendar', { params: { month: m } })
        .then((r) => setData(r.data))
        .catch((e) => toast.error(errMsg(e))),
    []
  );

  useEffect(() => {
    load(month);
  }, [month, load]);

  const goMonth = (delta) => {
    setData(null);
    setMonth(shiftMonth(month, delta));
  };

  const pick = (d) => {
    setSelected(d.date);
    setReason(d.reason || '');
  };

  // Open or close the selected date.
  const apply = async (open) => {
    setBusy(true);

    try {
      const { data: res } = await api.put('/admin/calendar/day', {
        date: selected,
        open,
        reason,
      });

      toast.success(open ? 'This day is now open' : 'This day is now closed');

      if (!open && res.bookings > 0) {
        toast(`${res.bookings} booking(s) already exist on this date. Please check them.`);
      }

      await load(month);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const day = data?.days.find((d) => d.date === selected);

  return (
    <div className='max-w-6xl mx-auto px-4 py-10'>
      <AdminTabs />

      <div className='flex items-center justify-between mb-4'>
        <h2 className='text-2xl font-extrabold'>{monthLabel(month)}</h2>
        <div className='flex gap-2'>
          <button className='btn glass' onClick={() => goMonth(-1)} aria-label='Previous month'>
            <ChevronLeft size={18} />
          </button>
          <button className='btn glass' onClick={() => goMonth(1)} aria-label='Next month'>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {!data ? (
        <div className='skeleton h-96' />
      ) : (
        <>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-6'>
            <Stat label='Open days' value={data.summary.openDays} />
            <Stat label='Closed days' value={data.summary.closedDays} />
            <Stat label='Special closures' value={data.summary.specialClosures} />
            <Stat
              label='Days with bookings'
              value={`${data.summary.daysWithBookings} (${data.summary.totalBookings} bookings)`}
            />
          </div>

          <div className='grid lg:grid-cols-3 gap-6'>
            <div className='lg:col-span-2 glass p-4'>
              <div className='grid grid-cols-7 gap-2 mb-2 text-center text-xs text-slate-400'>
                {weekdays.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>

              <div className='grid grid-cols-7 gap-2'>
                {Array.from({ length: data.days[0].weekday }, (_, i) => (
                  <span key={`blank-${i}`} />
                ))}

                {data.days.map((d) => (
                  <button
                    key={d.date}
                    onClick={() => pick(d)}
                    className={`min-h-16 rounded-xl border p-2 text-left transition ${cellClass(d)} ${
                      d.date === today ? 'ring-2 ring-violet-400' : ''
                    } ${d.date === selected ? 'outline-2 outline-white' : ''}`}
                  >
                    <span className='text-sm font-bold'>{Number(d.date.slice(8))}</span>
                    {d.bookings > 0 && (
                      <span className='block mt-1 text-[10px] px-1.5 rounded-full bg-violet-500/40 w-fit'>
                        {d.bookings} booked
                      </span>
                    )}
                    {d.reason && (
                      <span className='block text-[10px] text-slate-300 truncate'>{d.reason}</span>
                    )}
                  </button>
                ))}
              </div>

              <div className='flex flex-wrap gap-4 mt-4 text-xs text-slate-400'>
                <span>Normal open day</span>
                <span className='text-slate-500'>Weekly off</span>
                <span className='text-rose-300'>Special closure</span>
                <span className='text-emerald-300'>Special opening</span>
              </div>
            </div>

            <div className='space-y-6'>
              <div className='glass p-5'>
                {!day ? (
                  <p className='text-slate-400 text-sm'>Pick a date from this month.</p>
                ) : (
                  <>
                    <p className='text-slate-400 text-sm'>{day.date}</p>
                    <p className='text-lg font-bold'>{statusText(day)}</p>
                    <p className='text-sm text-slate-400 mt-1'>{day.bookings} booking(s) on this date</p>

                    {!day.open && day.bookings > 0 && (
                      <p className='text-amber-300 text-xs mt-2'>
                        This date is closed but already has bookings. Contact those customers.
                      </p>
                    )}

                    {day.open ? (
                      <>
                        <input
                          className='input mt-4'
                          placeholder='Reason (e.g. Diwali, maintenance)'
                          maxLength={80}
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                        />
                        <button className='btn btn-primary w-full mt-3' disabled={busy} onClick={() => apply(false)}>
                          Close this day
                        </button>
                      </>
                    ) : (
                      <button className='btn btn-primary w-full mt-4' disabled={busy} onClick={() => apply(true)}>
                        Open this day
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className='glass p-5'>
                <h3 className='font-bold mb-2'>Upcoming holidays</h3>
                {data.upcoming.length === 0 && (
                  <p className='text-slate-400 text-sm'>No special closures planned.</p>
                )}
                {data.upcoming.map((u) => (
                  <p key={u.date} className='text-sm'>
                    {u.date} <span className='text-slate-400'>{u.reason || 'Closed'}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
