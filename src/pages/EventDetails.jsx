import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToEvent } from '../services/eventService.js';
import {
    rsvpToEvent,
    cancelRsvp,
    subscribeToUserRsvps,
} from '../services/rsvpService.js';
import { sendRsvpConfirmationEmail } from '../services/emailService.js';
import CommentSection from '../components/CommentSection.jsx';
import PhotoGallery from '../components/PhotoGallery.jsx';
import Loader from '../components/Loader.jsx';
import '../styles/events.css';

function formatDate(date) {
    if (!date) return 'Date to be announced';
    return date.toLocaleString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function EventDetails() {
    const { id } = useParams();
    const { user, profile } = useAuth();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [myRsvps, setMyRsvps] = useState([]);
    const [busy, setBusy] = useState(false); // blocks double clicks
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
    const [imageFailed, setImageFailed] = useState(false);

    // Live event: the spots counter changes as soon as anyone joins or leaves
    useEffect(() => {
        setLoading(true);
        const unsubscribe = subscribeToEvent(id, (data) => {
            setEvent(data);
            setLoading(false);
        });
        return unsubscribe;
    }, [id]);

    // Live list of my RSVPs, so the button always shows the real state
    useEffect(() => {
        if (!user) return;
        const unsubscribe = subscribeToUserRsvps(user.uid, setMyRsvps);
        return unsubscribe;
    }, [user]);

    if (loading) return <Loader />;

    if (!event) {
        return (
            <div className="eh-empty">
                <h2>Event not found</h2>
                <p className="muted">It may have been removed.</p>
                <Link to="/" className="btn btn-primary">Back to events</Link>
            </div>
        );
    }

    // Events waiting for review (or rejected) are hidden from normal attendees
    const isStaff = profile?.role === 'admin' || event.organizerId === user?.uid;
    const moderation = event.moderationStatus;
    if (moderation && moderation !== 'approved' && !isStaff) {
        return (
            <div className="eh-empty">
                <h2>This event is not available</h2>
                <Link to="/" className="btn btn-primary">Back to events</Link>
            </div>
        );
    }

    const date = event.startsAt?.toDate ? event.startsAt.toDate() : null;
    const isCancelled = event.status === 'cancelled';
    const hasEnded = date ? date < new Date() : false;
    const count = event.attendeeCount || 0;
    const isFull = event.capacity != null && count >= event.capacity;
    const hasRsvp = myRsvps.some((r) => r.eventId === event.id);
    const showPoster = event.posterUrl && !imageFailed;

    const spotsText =
        event.capacity == null
            ? 'Unlimited spots'
            : `${count}/${event.capacity} going (${Math.max(0, event.capacity - count)} left)`;

    async function handleJoin() {
        setMessage(null);
        setBusy(true);
        try {
            await rsvpToEvent(event, user, profile);
            // Not awaited: the wrapper never throws and the user need not wait for it
            sendRsvpConfirmationEmail(event, profile);
            setMessage({ type: 'success', text: "You're going! A confirmation email is on its way." });
        } catch (err) {
            setMessage({ type: 'error', text: err.message || 'Could not join. Please try again.' });
        } finally {
            setBusy(false);
        }
    }

    async function handleCancel() {
        if (!window.confirm('Cancel your spot at this event?')) return;
        setMessage(null);
        setBusy(true);
        try {
            await cancelRsvp(event.id, user.uid);
            setMessage({ type: 'success', text: 'Your spot was cancelled.' });
        } catch (err) {
            setMessage({ type: 'error', text: err.message || 'Could not cancel. Please try again.' });
        } finally {
            setBusy(false);
        }
    }

    // One button, five states
    function renderAction() {
        if (isCancelled) {
            return <button className="btn btn-secondary" disabled>Event cancelled</button>;
        }
        if (hasEnded) {
            return <button className="btn btn-secondary" disabled>Event ended</button>;
        }
        if (hasRsvp) {
            return (
                <button className="btn btn-danger" onClick={handleCancel} disabled={busy}>
                    {busy ? 'Working…' : 'Cancel my spot'}
                </button>
            );
        }
        if (isFull) {
            return <button className="btn btn-secondary" disabled>Event full</button>;
        }
        return (
            <button className="btn btn-primary" onClick={handleJoin} disabled={busy}>
                {busy ? 'Joining…' : 'Join this event'}
            </button>
        );
    }

    return (
        <div className="eh-details">
            <Link to="/" className="eh-back">← All events</Link>

            <div className="eh-details-poster">
                {showPoster ? (
                    <img
                        src={event.posterUrl}
                        alt={`Poster for ${event.title}`}
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div className="eh-card-fallback">{event.category || 'Event'}</div>
                )}
            </div>

            <div className="eh-details-header">
                <span className="eh-card-category">{event.category}</span>
                {isCancelled && <span className="eh-badge eh-badge-cancelled">Cancelled</span>}
                {!isCancelled && hasEnded && <span className="eh-badge eh-badge-ended">Ended</span>}
                {!isCancelled && !hasEnded && isFull && <span className="eh-badge eh-badge-full">Full</span>}
                {hasRsvp && !isCancelled && <span className="eh-badge eh-badge-foryou">You're going</span>}
            </div>

            <h1>{event.title}</h1>

            <div className="eh-details-info">
                <p>📅 {formatDate(date)}</p>
                <p>📍 {event.location}</p>
                <p>👥 {spotsText}</p>
                {event.organizerName && <p>🎤 Organized by {event.organizerName}</p>}
            </div>

            {event.description && <p className="eh-details-desc">{event.description}</p>}

            <div className="eh-details-actions">{renderAction()}</div>

            {message && (
                <p className={message.type === 'success' ? 'success' : 'error'}>
                    {message.text}
                </p>
            )}

            <hr className="eh-sep" />
            <CommentSection eventId={event.id} />
            <hr className="eh-sep" />
            <PhotoGallery event={event} />
        </div>
    );
}