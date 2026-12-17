import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToEvents } from '../services/eventService.js';
import { CATEGORIES } from '../constants.js';
import EventCard from '../components/EventCard.jsx';
import Loader from '../components/Loader.jsx';
import '../styles/events.css';

function isVisible(event) {
    const status = event.moderationStatus;
    return !status || status === 'approved';
}

function getRangeEnd(range) {
    const end = new Date();
    end.setHours(23, 59, 59, 999); 
    if (range === 'today') return end;
    if (range === 'week') {
        const daysUntilSunday = (7 - end.getDay()) % 7;
        end.setDate(end.getDate() + daysUntilSunday);
        return end;
    }
    if (range === 'month') {
        return new Date(end.getFullYear(), end.getMonth() + 1, 0, 23, 59, 59, 999);
    }
    return null;
}

function hasFreeSpots(event) {
    if (event.status === 'cancelled') return false;
    return event.capacity == null || (event.attendeeCount || 0) < event.capacity;
}

export default function Home() {
    const { profile } = useAuth();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [dateRange, setDateRange] = useState('any'); 
    const [onlyFree, setOnlyFree] = useState(false);
    const [showPast, setShowPast] = useState(false);

    useEffect(() => {
        const unsubscribe = subscribeToEvents((list) => {
            setEvents(list);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const favorites = profile?.favoriteCategories || [];

    const visibleEvents = useMemo(() => {
        const now = new Date();
        const rangeEnd = getRangeEnd(dateRange);
        const text = search.trim().toLowerCase();

        let list = events.filter((event) => {
            if (!isVisible(event)) return false;

            const date = event.startsAt?.toDate ? event.startsAt.toDate() : null;
            const isPast = date ? date < now : false;

            if (showPast !== isPast) return false;
            if (text && !(event.title || '').toLowerCase().includes(text)) return false;
            if (category !== 'All' && event.category !== category) return false;
            if (onlyFree && !hasFreeSpots(event)) return false;
            if (!showPast && rangeEnd && date && date > rangeEnd) return false;

            return true;
        });

        if (showPast) {
            list = [...list].reverse();
        } else if (favorites.length > 0) {
            list = [...list].sort(
                (a, b) =>
                    Number(favorites.includes(b.category)) -
                    Number(favorites.includes(a.category))
            );
        }
        return list;
    }, [events, search, category, dateRange, onlyFree, showPast, favorites]);

    function resetFilters() {
        setSearch('');
        setCategory('All');
        setDateRange('any');
        setOnlyFree(false);
        setShowPast(false);
    }

    if (loading) return <Loader />;

    return (
        <div>
            <h1>Events</h1>

            <div className="eh-filters">
                <input
                    type="search"
                    placeholder="Search events by title…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="chips">
                    {['All', ...CATEGORIES].map((c) => (
                        <button
                            key={c}
                            type="button"
                            className={c === category ? 'chip chip-active' : 'chip'}
                            onClick={() => setCategory(c)}
                        >
                            {c}
                        </button>
                    ))}
                </div>

                <div className="eh-filter-row">
                    <select
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                        disabled={showPast}
                        aria-label="Date"
                    >
                        <option value="any">Any date</option>
                        <option value="today">Today</option>
                        <option value="week">This week</option>
                        <option value="month">This month</option>
                    </select>

                    <label className="eh-check">
                        <input
                            type="checkbox"
                            checked={onlyFree}
                            onChange={(e) => setOnlyFree(e.target.checked)}
                        />
                        Only with free spots
                    </label>

                    <label className="eh-check">
                        <input
                            type="checkbox"
                            checked={showPast}
                            onChange={(e) => setShowPast(e.target.checked)}
                        />
                        Show past events
                    </label>
                </div>
            </div>

            <p className="muted">
                {visibleEvents.length} {visibleEvents.length === 1 ? 'event' : 'events'}
                {showPast ? ' (past)' : ''}
            </p>

            {visibleEvents.length === 0 ? (
                <div className="eh-empty">
                    <p className="muted">No events match your filters.</p>
                    <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                        Clear filters
                    </button>
                </div>
            ) : (
                <div className="eh-grid">
                    {visibleEvents.map((event) => (
                        <EventCard
                            key={event.id}
                            event={event}
                            forYou={!showPast && event.status !== 'cancelled' && favorites.includes(event.category)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}