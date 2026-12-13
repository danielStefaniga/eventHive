import { useEffect, useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToEvent, updateEvent } from '../services/eventService.js';
import EventForm from '../components/EventForm.jsx';
import Loader from '../components/Loader.jsx';

export default function EditEvent() {
    const { id } = useParams();
    const { profile } = useAuth();
    const navigate = useNavigate();
    const [event, setEvent] = useState(undefined);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribe = subscribeToEvent(id, setEvent);
        return unsubscribe;
    }, [id]);

    if (event === undefined) return <Loader />;
    if (event === null) return <Navigate to="/organizer/events" replace />;

    if (profile && event.organizerId !== profile.uid) {
        return <Navigate to="/organizer/events" replace />;
    }

    if (event.status === 'cancelled') {
        return (
            <div className="card auth-card">
                <h1>{event.title}</h1>
                <p className="error">This event is cancelled and can no longer be edited.</p>
            </div>
        );
    }

    async function handleSubmit(data) {
        setError('');
        setBusy(true);
        try {
            await updateEvent(id, data);
            navigate(`/events/${id}`);
        } catch (err) {
            console.error('updateEvent failed:', err);
            setError('Could not save the changes. Please try again.');
            setBusy(false);
        }
    }

    return (
        <div className="card auth-card">
            <h1>Edit event</h1>
            {error && <p className="error">{error}</p>}
            <EventForm
                initial={event}
                minCapacity={event.attendeeCount || 0}
                submitLabel="Save changes"
                busy={busy}
                onSubmit={handleSubmit}
            />
        </div>
    );
}
