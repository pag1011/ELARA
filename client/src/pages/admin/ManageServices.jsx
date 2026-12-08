import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios';
import AdminTabs from './AdminTabs';

const empty = { name: '', description: '', price: '', durationMins: 30, icon: '✨' };

export default function ManageServices() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api.get('/services/all').then((r) => setList(r.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editId) await api.put(`/services/${editId}`, form); else await api.post('/services', form);
      toast.success(editId ? 'Service updated' : 'Service added');
      setForm(empty); setEditId(null); load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const toggle = async (s) => {
    try {
      await api.put(`/services/${s._id}`, { isActive: !s.isActive });
      toast.success(s.isActive ? 'Service hidden' : 'Service is visible again');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className='max-w-6xl mx-auto px-4 py-10'>
      <AdminTabs />
      <form onSubmit={save} className='glass p-5 grid md:grid-cols-6 gap-3 items-end'>
        <input className='input md:col-span-2' placeholder='Service name' value={form.name} onChange={set('name')} required />
        <input className='input' type='number' placeholder='Price' value={form.price} onChange={set('price')} required />
        <input className='input' type='number' placeholder='Minutes' value={form.durationMins} onChange={set('durationMins')} />
        <input className='input' placeholder='Emoji' value={form.icon} onChange={set('icon')} />
        <button className='btn btn-primary'>{editId ? 'Update' : 'Add'}</button>
        <input className='input md:col-span-6' placeholder='Short description' value={form.description} onChange={set('description')} />
      </form>
      <div className='mt-6 space-y-3'>
        {list.map((s) => (
          <div key={s._id} className={`glass p-4 flex items-center justify-between ${s.isActive ? '' : 'opacity-60'}`}>
            <p>
              <span className='text-2xl mr-2'>{s.icon}</span><b>{s.name}</b>
              {!s.isActive && <span className='ml-2 text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300'>Hidden</span>}
              <span className='text-slate-400 text-sm ml-2'>₹{s.price} • {s.durationMins} min</span>
            </p>
            <div className='flex gap-4 text-sm'>
              <button className='text-violet-300' onClick={() => {
                setEditId(s._id);
                setForm({ name: s.name, description: s.description, price: s.price, durationMins: s.durationMins, icon: s.icon });
                window.scrollTo(0, 0);
              }}>Edit</button>
              <button className={s.isActive ? 'text-rose-300' : 'text-emerald-300'} onClick={() => toggle(s)}>
                {s.isActive ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}