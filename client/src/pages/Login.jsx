import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const demo = import.meta.env.VITE_DEMO_MODE === 'true';

  // Handle login for both regular users and demo accounts.
  const go = async (email, password) => {
    setBusy(true);

    try {
      const user = await login(email, password);
      toast.success('Welcome back!');
      navigate(user.role === 'admin' ? '/admin' : '/services');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='max-w-md mx-auto px-4 py-16'>
      <div className='glass p-8'>
        <h2 className='text-2xl font-extrabold'>Login</h2>

        <form
          className='space-y-3 mt-5'
          onSubmit={(e) => {
            e.preventDefault();
            go(form.email, form.password);
          }}
        >
          <input
            className='input'
            type='email'
            placeholder='Email'
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <PasswordInput
            placeholder='Password'
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
          />

          <button className='btn btn-primary w-full' disabled={busy}>
            Login
          </button>
        </form>

        {demo && (
          <div className='grid grid-cols-2 gap-2 mt-4'>
            <button className='btn glass text-sm' 
              disabled={busy} 
              onClick={() => go('admin@elara.com', 'Admin@123')
            }
          >
          Try demo admin
            </button>

            <button
              className='btn glass text-sm'
              disabled={busy}
              onClick={() => go('customer@elara.com', 'Demo@123')}
            >
            Try demo customer
            </button>
          </div>
)}

        <p className='text-sm text-slate-400 mt-5'>
          New here?{' '}
          <Link className='text-violet-400' to='/register'>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
