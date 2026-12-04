import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from './Loader.jsx';

export default function ProtectedRoute({ children, requireRole }) {
    const { user, profile, loading } = useAuth();

    if (loading) return <Loader />;
    if (!user) return <Navigate to="/login" replace />;
    if (!profile) return <Navigate to="/complete-profile" replace />;
    if (requireRole && profile.role !== requireRole) return <Navigate to="/" replace />;

    return children;
}