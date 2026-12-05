import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  // Show a loading placeholder while the session is being verified.
  if (loading) {
    return <div className='skeleton h-40 max-w-md mx-auto mt-20' />;
  }

  // Redirect users who are not logged in to the login page.
  if (!user) {
    return <Navigate to='/login' replace />;
  }

  // Prevent users from accessing routes outside their assigned role.
  if (role && user.role !== role) {
    return <Navigate to='/' replace />;
  }

  return children;
}
