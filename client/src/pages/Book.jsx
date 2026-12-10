import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/axios';

export default function Book() {
  const { id } = useParams();
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('en-CA');

  const [service, setService] = useState(null);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState(null);
  const [closed, setClosed] = useState(false);
  const [closedReason, setClosedReason] = useState('');
  const [time, setTime] = useState('');
  const [busy, setBusy] = useState(false);

  // Fetch the selected service details.
  useEffect(() => {
    api.get(`/services/${id}`)
      .then((r) => setService(r.data))
      .catch(() => navigate('/services'));
  }, [id, navigate]);

  // Fetch available time slots for a date.
  const loadSlots = (d) =>
    api.get('/slots', { params: { date: d } }).then((r) => {
      setSlots(r.data.slots);
      setClosed(r.data.closed);
      setClosedReason(r.data.reason || '');
    });

  // Reload the slots whenever the selected date changes.
  useEffect(() => {
    loadSlots(date).catch((e) => toast.error(errMsg(e)));
  }, [date]);

  // Change the date and clear the previous selection.
  const changeDate = (value) => {
    if (!value) return;
    setDate(value);
    setTime('');
    setSlots(null);
  };

  // Confirm the booking and handle API errors.
  const confirm = async () => {
    setBusy(true);

    try {
      await api.post('/bookings', {
        serviceId: id,
        date,
        startTime: time,
      });

      toast.success('Booking confirmed!');
      navigate('/my-bookings');
    } catch (e) {
      toast.error(errMsg(e));
      setTime('');
      loadSlots(date);
    } finally {
      setBusy(false);
    }
  };

  if (!service) {
    return <div className='skeleton h-64 max-w-2xl mx-auto mt-12' />;
  }

  return (
    <div className='max-w-2xl mx-auto px-4 py-10'>
      <div className='glass p-8'>
        <div className='flex items-center gap-4'>
          <span className='text-4xl'>{service.icon}</span>
          <div>
            <h2 className='text-2xl font-extrabold'>{service.name}</h2>
            <p className='text-slate-400 text-sm'>
              ₹{service.price} • {service.durationMins} min
            </p>
          </div>
        </div>

        <label className='block mt-6 mb-2 text-sm text-slate-300'>
          Choose a date
        </label>

        <input
          className='input'
          type='date'
          min={today}
          value={date}
          onChange={(e) => changeDate(e.target.value)}
        />

        <p className='mt-6 mb-2 text-sm text-slate-300'>
          Choose a time
        </p>

        {slots === null && <div className='skeleton h-24' />}

        {closed && (
          <p className='text-amber-300 text-sm'>
            {closedReason ? `We are closed: ${closedReason}. Please pick another date.` : 'We are closed on this day. Please pick another date.'}
          </p>
        )}

        {!closed && slots !== null && (
        <div className='grid grid-cols-3 sm:grid-cols-4 gap-2'>
          {slots.map((s) => (
            <button
              key={s.time}
              disabled={!s.available}
              onClick={() => setTime(s.time)}
              className={`rounded-xl py-2 text-sm border transition ${
              time === s.time ? 'bg-violet-500 border-violet-400' : 'border-white/10 bg-white/5'
              } ${
              s.available ? 'hover:border-violet-400' : 'opacity-30 line-through cursor-not-allowed'}`} >
              {s.time}
            </button>
          ))}
        </div>
        )}

        <button
          className='btn btn-primary w-full mt-8'
          disabled={!time || busy}
          onClick={confirm}
        >
          {time ? `Confirm booking for ${time}` : 'Select a time'}
        </button>
      </div>
    </div>
  );
}
