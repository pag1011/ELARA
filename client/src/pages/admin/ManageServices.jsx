import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios';
import AdminTabs from './AdminTabs';

const empty = {
  name: '',
  description: '',
  price: '',
  durationMins: 30,
  icon: '✨',
};

export default function ManageServices() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  // Fetch all available services from the backend.
  const load = () =>
    api.get('/services').then((r) => setList(r.data));

  useEffect(() => {
    load();
  }, []);

  // Update the selected form field.
  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.value });

  // Add a new service or update an existing one.
  const save = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await api.put(`/services/${editId}`, form);
      } else {
        await api.post('/services', form);
      }

      toast.success(editId ? 'Service updated' : 'Service added');

      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  // Hide a service after admin confirmation.
  const remove = async (id) => {
    if (!window.confirm('Hide this service?')) return;

    await api.delete(`/services/${id}`);
    load();
  };

  return (
    <div className='max-w-6xl mx-auto px-4 py-10'>
      <AdminTabs />

      <form
        onSubmit={save}
        className='glass p-5 grid md:grid-cols-6 gap-3 items-end'
      >
        <input
          className='input md:col-span-2'
          placeholder='Service name'
          value={form.name}
          onChange={set('name')}
          required
        />

        <input
          className='input'
          type='number'
          placeholder='Price'
          value={form.price}
          onChange={set('price')}
          required
        />

        <input
          className='input'
          type='number'
          placeholder='Minutes'
          value={form.durationMins}
          onChange={set('durationMins')}
        />

        <input
          className='input'
          placeholder='Emoji'
          value={form.icon}
          onChange={set('icon')}
        />

        <button className='btn btn-primary'>
          {editId ? 'Update' : 'Add'}
        </button>

        <input
          className='input md:col-span-6'
          placeholder='Short description'
          value={form.description}
          onChange={set('description')}
        />
      </form>

      <div className='mt-6 space-y-3'>
        {list.map((s) => (
          <div
            key={s._id}
            className='glass p-4 flex items-center justify-between'
          >
            <p>
              <span className='text-2xl mr-2'>{s.icon}</span>
              <b>{s.name}</b>{' '}
              <span className='text-slate-400 text-sm'>
                ₹{s.price} • {s.durationMins} min
              </span>
            </p>

            <div className='flex gap-4 text-sm'>
              <button
                className='text-violet-300'
                onClick={() => {
                  setEditId(s._id);
                  setForm(s);
                  window.scrollTo(0, 0);
                }}
              >
                Edit
              </button>

              <button
                className='text-rose-300'
                onClick={() => remove(s._id)}
              >
                Hide
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}