import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToEvents } from '../services/eventService.js';
import { subscribeToUserRsvps } from '../services/rsvpService.js';
import EventCard from '../components/EventCard.jsx';
import Loader from '../components/Loader.jsx';
import '../styles/events.css';

export default function MyEvents() {
    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [rsvps, setRsvps] = useState([]);
    const [eventsLoaded, setEventsLoaded] = useState(false);
    const [rsvpsLoaded, setRsvpsLoaded] = useState(false);
    const [tab, setTab] = useState('upcoming'); 

    useEffect(() => {
        const unsubscribe = subscribeToEvents((list) => {
            setEvents(list);
            setEventsLoaded(true);
        });
        return unsubscribe;
    }, []);

    useEffect(() => {
        if (!user) return;
        const unsubscribe = subscribeToUserRsvps(user.uid, (list) => {
            setRsvps(list);
            setRsvpsLoaded(true);
        });
        return unsubscribe;
    }, [user]);

    const { upcoming, past } = useMemo(() => {
        const eventsById = new Map(events.map((e) => [e.id, e]));
        const now = new Date();

        const mine = rsvps
            .map((rsvp) => eventsById.get(rsvp.eventId))
            .filter(Boolean);

        const isPast = (e) => (e.startsAt?.toDate ? e.startsAt.toDate() < now : false);
        const time = (e) => (e.startsAt?.seconds || 0);

        return {
            upcoming: mine.filter((e) => !isPast(e)).sort((a, b) => time(a) - time(b)),
            past: mine.filter(isPast).sort((a, b) => time(b) - time(a)), 
        };
    }, [events, rsvps]);

    if (!eventsLoaded || !rsvpsLoaded) return <Loader />;

    const list = tab === 'upcoming' ? upcoming : past;

    function statusLabel(event) {
        if (event.status === 'cancelled') {
            return { text: 'Cancelled by organizer', cls: 'eh-status eh-status-cancelled' };
        }
        if (tab === 'past') {
            return { text: 'Attended', cls: 'eh-status eh-status-past' };
        }
        return { text: 'Going', cls: 'eh-status eh-status-going' };
    }

    return (
        <div>
            <h1>My events</h1>

            <div className="eh-tabs">
                <button
                    type="button"
                    className={tab === 'upcoming' ? 'btn btn-primary' : 'btn btn-secondary'}
                    onClick={() => setTab('upcoming')}
                >
                    Upcoming ({upcoming.length})
                </button>
                <button
                    type="button"
                    className={tab === 'past' ? 'btn btn-primary' : 'btn btn-secondary'}
                    onClick={() => setTab('past')}
                >
                    Past ({past.length})
                </button>
            </div>

            {list.length === 0 ? (
                <div className="eh-empty">
                    <p className="muted">
                        {tab === 'upcoming'
                            ? "You haven't joined any upcoming events yet."
                            : 'No past events yet.'}
                    </p>
                    {tab === 'upcoming' && (
                        <Link to="/" className="btn btn-primary">Browse events</Link>
                    )}
                </div>
            ) : (
                <div className="eh-grid">
                    {list.map((event) => {
                        const status = statusLabel(event);
                        return (
                            <div key={event.id} className="eh-mine">
                                <EventCard event={event} />
                                <span className={status.cls}>{status.text}</span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}