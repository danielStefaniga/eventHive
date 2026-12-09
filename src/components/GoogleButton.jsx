import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithGoogle, getAuthErrorMessage } from '../services/authService.js';

export default function GoogleButton({ onError, label = 'Continue with Google' }) {
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);

    async function handleClick() {
        onError('');
        setBusy(true);
        try {
            const { isNewUser } = await loginWithGoogle();
            if (isNewUser) navigate('/complete-profile');
        } catch (err) {
            onError(getAuthErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <button type="button" className="btn btn-google" onClick={handleClick} disabled={busy}>
            {busy ? 'Opening Google...' : label}
        </button>
    );
}