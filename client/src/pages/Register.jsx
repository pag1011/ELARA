import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';
import PasswordInput from '../components/PasswordInput';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [busy, setBusy] = useState(false);

  // Update the selected form field without changing the other values.
  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.value });

  // Create a new account and redirect after successful registration.
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created!');
      navigate('/services');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='max-w-md mx-auto px-4 py-16'>
      <form className='glass p-8 space-y-3' onSubmit={submit}>
        <h2 className='text-2xl font-extrabold mb-2'>
          Create account
        </h2>

        <input
          className='input'
          placeholder='Full name'
          value={form.name}
          onChange={set('name')}
          required
        />

        <input
          className='input'
          type='email'
          placeholder='Email'
          value={form.email}
          onChange={set('email')}
          required
        />

        <PasswordInput
          placeholder='Password (min 6 characters)'
          value={form.password}
          onChange={set('password')}
          required
        />

        <button className='btn btn-primary w-full' disabled={busy}>
          Register
        </button>

        <p className='text-sm text-slate-400'>
          Already registered?{' '}
          <Link className='text-violet-400' to='/login'>
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
