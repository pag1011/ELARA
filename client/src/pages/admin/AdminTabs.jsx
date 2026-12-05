import { NavLink } from 'react-router-dom';

export default function AdminTabs() {
  const cls = ({ isActive }) =>
    `px-4 py-2 rounded-full text-sm ${
      isActive ? 'bg-violet-500' : 'glass'
    }`;

  return (
    <div className='flex gap-2 mb-6'>
      <NavLink end to='/admin' className={cls}>
        Dashboard
      </NavLink>

      <NavLink to='/admin/services' className={cls}>
        Services
      </NavLink>

      <NavLink to='/admin/bookings' className={cls}>
        Bookings
      </NavLink>
    </div>
  );
}