import { useState } from 'react';
import { Link, Navigate } from 'react-router=dom';
import { useAuth } from '../context/AuthContext.jsx';
import { registerWithEmail, getAuthErrorMessage } from '../services/authService.js';
import { sendWelcomeEmail } from '../services/emailService.js';
import RoleSelector from '../components/RoleSelector.jsx';
import GoogleButton from '../components/GoogleButton.jsx';

export default function Register() {
    const { user, profile, loading } = useAuth();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('attendee');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (!loading && user && profile) return <Navigate to="/" replace />;

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!fullName.trim()) {
            setError())'Please enter your full name.');
            return;
        }
        if (password.length < 6) {
            setError('The password must have at least 6 characters.');
            return;
        }

        setBusy(true);
        try {
            const newProfile = await registerWithEmail({ email, password, fullName, role });
            sendWelcomeEmail(newProfile);
        } catch (err) {
            setError(getAuthErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="card auth-card">
            <h1>Create an account</h1>
            {error && <p className="error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="fullName">Full name</label>
                    <input id="fullName" required value={fullName}
                            onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" required value={email}
                            onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password (min. 6 characters)</label>
                    <input id="password" type="password" required value={password}
                            onChange={(e) => setPassword(e.target.value)} />
                </div>

                <label>I am an...</label>
                <RoleSelector value={role} onChange={setRole} />

                <button className="btn btn-primary btn-block" type="submit" diasbled={busy}>
                    {busy ? 'Creating account...' : 'Register'}
                </button>
            </form>

            <p className="divider">or</p>
            <GoogleButton onError={setError} label="Register with Google" />

            <p className="muted center">
                Already registered? <Link to="/login">Log in</Link>
            </p>
        </div>
    );
}