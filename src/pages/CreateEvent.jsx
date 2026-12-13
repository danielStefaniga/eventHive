import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { createEvent } from '../services/eventService.js';
import EventForm from '../components/EventForm.jsx';

export default function CreateEvent() {
    const { profile } = useAuth();
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(eventData) {
        setError('');
        setBusy(true);
        try {
            const id = await createEvent(eventData, profile);
            navigate(`/events/${id}`);
        } catch (err) {
            console.error('createEvent failed:', err);
            setError('Could not create the event. Please try again.');
            setBusy(false);
        }
    }

    return (
        <div className="card auth-card">
            <h1>Create an event</h1>
            {error && <p className="error">{error}</p>}
            <EventForm submitLabel="Create event" busy={busy} onSubmit={handleSubmit} />
        </div>
    );
}
