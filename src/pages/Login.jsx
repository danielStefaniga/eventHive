import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { loginWithEmail, getAuthErrorMessage } from '../services/authService.js';
import GoogleButton from '../components/GoogleButton.jsx';

export default function Login() {
    const { user, profile, loading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (!loading && user && profile) return <Navigate to ="/" replace />;

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            await loginWithEmail(email, password);
        } catch (err) {
            setError(getAuthErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="card auth-card">
            <h1>Log in</h1>
            {error && <p className="error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" required value={email}
                            onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input id="password" type="password" required value={password}
                            onChange={(e) => setPassword(e.target.value)} />
                </div>
                <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
                    {busy ? 'Logging in...' : 'Log in'}
                </button>
            </form>

            <p className="divider">or</p>
            <GoogleButton onError={setError} />

            <p className="muted center">
                No account yet? <Link to="/register">Register</Link>
            </p>
        </div>
    );
}
