import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
    subscribeToOrganizerEvents,
    cancelEvent,
} from '../services/eventService.js';
import { sendEventCancelledEmail } from '../services/emailService.js';
import Loader from '../components/Loader.jsx';

async function getEventRsvps() {
    return [];
}

function formatDate(ts) {
    if (!ts?.toDate) return '';
    return ts.toDate().toLocaleString();
}

export default function OrganizerEvents() {
    const { profile } = useAuth();
    const [events, setEvents] = useState(null); // null = still loading
    const [cancellingId, setCancellingId] = useState(null);

    useEffect(() => {
        if (!profile) return;
        const unsubscribe = subscribeToOrganizerEvents(profile.uid, setEvents);
        return unsubscribe;
    }, [profile]);

    async function handleCancel(event) {
        const ok = window.confirm(
            `Cancel "${event.title}"? Everyone who signed up will be notified.`
        );
        if (!ok) return;

        setCancellingId(event.id);
        try {
            await cancelEvent(event.id);
            const rsvps = await getEventRsvps(event.id);
            await sendEventCancelledEmail(event, rsvps);
        } catch (err) {
            console.error('cancelEvent failed:', err);
            window.alert('Could not cancel the event. Please try again.');
        } finally {
            setCancellingId(null);
        }
    }

    if (events === null) return <Loader />;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <h1>Manage events</h1>
                <Link className="btn btn-primary" to="/organizer/events/new">New event</Link>
            </div>

            {events.length === 0 && (
                <p className="muted">You have not created any events yet.</p>
            )}

            <div className="grid">
                {events.map((event) => {
                    const cancelled = event.status === 'cancelled';
                    return (
                        <div className="card" key={event.id}>
                            <h3 style={{ margin: '0 0 6px' }}>
                                {event.title}{' '}
                                {cancelled && <span className="badge badge-danger">Cancelled</span>}
                            </h3>
                            <p className="muted" style={{ margin: '0 0 4px' }}>{formatDate(event.startsAt)}</p>
                            <p className="muted" style={{ margin: '0 0 12px' }}>
                                {event.attendeeCount} going
                                {event.capacity ? ` / ${event.capacity}` : ' / Unlimited'}
                            </p>

                            <div style={{ display: 'flex', gap: 8 }}>
                                {!cancelled && (
                                    <Link className="btn btn-secondary" to={`/organizer/events/${event.id}/edit`}>
                                        Edit
                                    </Link>
                                )}
                                {!cancelled && (
                                    <button
                                        className="btn btn-danger"
                                        onClick={() => handleCancel(event)}
                                        disabled={cancellingId === event.id}
                                    >
                                        {cancellingId === event.id ? 'Cancelling...' : 'Cancel'}
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
