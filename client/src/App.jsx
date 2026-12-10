import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Services from './pages/Services';
import Login from './pages/Login';
import Register from './pages/Register';
import Book from './pages/Book';
import MyBookings from './pages/MyBookings';
import Dashboard from './pages/admin/Dashboard';
import ManageServices from './pages/admin/ManageServices';
import ManageBookings from './pages/admin/ManageBookings';
import ManageSettings from './pages/admin/ManageSettings';
import ManageCalendar from './pages/admin/ManageCalendar';

// Wrap admin pages with role-based access protection.
const admin = (el) => <ProtectedRoute role='admin'>{el}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/services' element={<Services />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route
            path='/book/:id'
            element={
              <ProtectedRoute>
                <Book />
              </ProtectedRoute>
            }
          />
          <Route
            path='/my-bookings'
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route path='/admin' element={admin(<Dashboard />)} />
          <Route path='/admin/services' element={admin(<ManageServices />)} />
          <Route path='/admin/bookings' element={admin(<ManageBookings />)} />
          <Route path='/admin/calendar' element={admin(<ManageCalendar />)} />
          <Route path='/admin/settings' element={admin(<ManageSettings />)} />
        </Routes>
      </main>
    </>
  );
}
