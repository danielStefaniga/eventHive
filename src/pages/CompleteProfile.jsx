import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { completeProfile, getAuthErrorMessage } from '../services/authService.js';
import { sendWelcomeEmail } from '../services/emailService.js';
import RoleSelector from '../components/RoleSelector.jsx';
import Loader from '../components/Loader.jsx';

export default function CompleteProfile() {
    const { user, profile, loading } = useAuth();
    const navigate = useNavigate();
    const [nameInput, setNameInput] = useState(null);
    const [role, setRole] = useState('attendee');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (loading) return <Loader />;
    if (!user) return <Navigate to="/login" replace />;
    if (profile) return <Navigate to="/" replace />;

    const fullName = nameInput ?? user.displayName ?? '';

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        if (!fullName.trim()) {
            setError('Please enter your full name.');
            return;
        }
        setBusy(true);
        try {
            const newProfile = await completeProfile(user.uid, { fullName, role });
            sendWelcomeEmail(newProfile);
            navigate('/');
        } catch (err) {
            setError(getAuthErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="card auth-card">
            <h1>One last step</h1>
            <p className="muted">Signed in as {user.email}</p>
            {error && <p className="error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="fullName">Full name</label>
                    <input id="fullName" required value={fullName}
                            onChange={(e) => setNameInput(e.target.value)} />
                </div>
                
                <label>I am an...</label>
                <RoleSelector value={role} onChange={setRole} />

                <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
                    {busy ? 'Saving...' : 'Continue'}
                </button>
            </form>
        </div>
    );
}
