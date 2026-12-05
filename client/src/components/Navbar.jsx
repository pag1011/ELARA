import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Apply different styles to active and inactive navigation links.
  const link = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-sm ${
      isActive ? 'bg-white/10' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className='sticky top-0 z-30 backdrop-blur-xl bg-slate-950/60 border-b border-white/10'>
      <div className='max-w-6xl mx-auto flex items-center justify-between px-4 py-3'>
        <Link
          to='/'
          className='font-extrabold text-lg bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent'
        >
          ELARA
        </Link>

        <nav className='flex items-center gap-1'>
          <NavLink to='/services' className={link}>
            Services
          </NavLink>

          {user && (
            <NavLink to='/my-bookings' className={link}>
              My bookings
            </NavLink>
          )}

          {user?.role === 'admin' && (
            <NavLink to='/admin' className={link}>
              Admin
            </NavLink>
          )}

          {user ? (
            <button
              className='btn btn-primary ml-2'
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              Logout
            </button>
          ) : (
            <Link to='/login' className='btn btn-primary ml-2'>
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
