import { useEffect, useState } from 'react';
import { subscribeToEvents } from '../services/eventService.js';
import EventCard from '../components/EventCard.jsx';
import '../styles/events.css';

export default function Home() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = subscribeToEvents((list) => {
            setEvents(list);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    if (loading) return <p className="muted">Loading events…</p>;
    if (events.length === 0) return <p className="muted">No events yet.</p>;

    return (
        <div>
            <h1>Events</h1>
            <div className="eh-grid">
                {events.map((event) => (
                    <EventCard key={event.id} event={event} />
                ))}
            </div>
        </div>
    );
}