import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/events.css';

function formatDate(date) {
    if (!date) return 'Date to be announced';
    return date.toLocaleString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatSpots(event) {
    if (event.capacity == null) return 'Unlimited';
    return `${event.attendeeCount || 0}/${event.capacity}`;
}

export default function EventCard({ event, forYou = false }) {
    const [imageFailed, setImageFailed] = useState(false);

    const date = event.startsAt?.toDate ? event.startsAt.toDate() : null;
    const isCancelled = event.status === 'cancelled';
    const hasEnded = date ? date < new Date() : false;
    const isFull =
        event.capacity != null && (event.attendeeCount || 0) >= event.capacity;

    const showPoster = event.posterUrl && !imageFailed;

    return (
        <Link to={`/events/${event.id}`} className="eh-card">
            <div className="eh-card-poster">
                {showPoster ? (
                    <img
                        src={event.posterUrl}
                        alt={`Poster for ${event.title}`}
                        loading="lazy"
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div className="eh-card-fallback">{event.category || 'Event'}</div>
                )}

                <div className="eh-card-badges">
                    {forYou && <span className="eh-badge eh-badge-foryou">For you</span>}
                    {isCancelled && <span className="eh-badge eh-badge-cancelled">Cancelled</span>}
                    {!isCancelled && hasEnded && <span className="eh-badge eh-badge-ended">Ended</span>}
                    {!isCancelled && !hasEnded && isFull && <span className="eh-badge eh-badge-full">Full</span>}
                </div>
            </div>

            <div className="eh-card-body">
                <span className="eh-card-category">{event.category}</span>
                <h3 className="eh-card-title">{event.title}</h3>
                <p className="eh-card-meta">📅 {formatDate(date)}</p>
                <p className="eh-card-meta">📍 {event.location}</p>
                <p className="eh-card-meta">👥 {formatSpots(event)}</p>
            </div>
        </Link>
    );
}