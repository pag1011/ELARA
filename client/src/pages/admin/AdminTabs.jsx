import { NavLink } from 'react-router-dom';

export default function AdminTabs() {
  // Apply active styling to the selected admin tab.
  const cls = ({ isActive }) =>
    `px-4 py-2 rounded-full text-sm ${isActive ? 'bg-violet-500' : 'glass'}`;

  return (
    <div className='flex flex-wrap gap-2 mb-6'>
      <NavLink end to='/admin' className={cls}>
        Dashboard
      </NavLink>

      <NavLink to='/admin/services' className={cls}>
        Services
      </NavLink>

      <NavLink to='/admin/bookings' className={cls}>
        Bookings
      </NavLink>

      <NavLink to='/admin/calendar' className={cls}>
        Calendar
      </NavLink>

      <NavLink to='/admin/settings' className={cls}>
        Settings
      </NavLink>
    </div>
  );
}
