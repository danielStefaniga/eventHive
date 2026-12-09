import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { logout } from '../services/authService.js';

function Avatar({ profile }) {
    if (profile.avatarUrl) {
        return <img className="avatar" src={profile.avatarUrl} alt="" />;
    }
    const initial = (profile.fullName || '?').charAt(0).toUpperCase();
    return <span className="avatar avatar-initial">{initial}</span>;
}

export default function Navbar() {
    const { user, profile, loading } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate('/login');
    }

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <NavLink to="/" className="brand">EventHive</NavLink>

                <nav className="nav-links">
                    {user && profile && (
                        <>
                            <NavLink to="/" end>Events</NavLink>
                            <NavLink to="/my-events">My events</NavLink>
                            {profile.role === 'organizer' && (
                                <NavLink to="/organizer/events">Manage events</NavLink>
                            )}
                            {profile.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
                            <NavLink to="/profile" className="nav-profile">
                                <Avatar profile={profile} />
                                <span>{profile.fullName}</span>
                            </NavLink>
                            <button className="btn btn-secondary" onClick={handleLogout}>Log out</button>
                        </>
                    )}

                    {user && !profile && !loading && (
                        <button className="btn btn-secondary" onClick={handleLogout}>Log out</button>
                    )}

                    {!user && !loading && (
                        <>
                            <NavLink to="/login">Log in</NavLink>
                            <NavLink to="/register">Register</NavLink>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
