import { useState, useEffect } from 'react';
import { subscribeToEvents, deleteEvent } from '../services/eventService.js';
import { subscribeToComments, deleteComment } from '../services/commentService.js';
import { sendEventRemovedEmail } from '../services/emailService.js';
import Loader from '../components/Loader.jsx';

export default function Admin() {
    const [events, setEvents]           = useState([]);
    const [loading, setLoading]         = useState(true);
    const [expandedId, setExpandedId]   = useState(null); // event whose comments are shown
    const [comments, setComments]       = useState([]);   // comments for expanded event
    const [actionMsg, setActionMsg]     = useState('');

    // Subscribe to all events
    useEffect(() => {
        const unsub = subscribeToEvents((evts) => {
            setEvents(evts);
            setLoading(false);
        });
        return unsub;
    }, []);

    // Subscribe to comments of the expanded event
    useEffect(() => {
        if (!expandedId) {
            setComments([]);
            return;
        }
        const unsub = subscribeToComments(expandedId, setComments);
        return unsub;
    }, [expandedId]);

    function flash(msg) {
        setActionMsg(msg);
        setTimeout(() => setActionMsg(''), 3000);
    }

    async function handleRemoveEvent(event) {
        if (!window.confirm(`Remove "${event.title}"? This cannot be undone.`)) return;
        try {
            await deleteEvent(event.id);
            await sendEventRemovedEmail(event);
            flash(`"${event.title}" removed and organizer notified.`);
            // Collapse if this event was expanded
            if (expandedId === event.id) setExpandedId(null);
        } catch (err) {
            console.error('Remove event failed:', err);
            flash('Error removing event. See console.');
        }
    }

    async function handleDeleteComment(commentId) {
        if (!expandedId) return;
        try {
            await deleteComment(expandedId, commentId);
        } catch (err) {
            console.error('Delete comment failed:', err);
        }
    }

    function toggleExpand(eventId) {
        setExpandedId((prev) => (prev === eventId ? null : eventId));
    }

    if (loading) return <Loader />;

    return (
        <div className="admin-page">
            <h1>Admin Panel</h1>
            <p className="muted">{events.length} events in total.</p>

            {actionMsg && <p className="success-msg">{actionMsg}</p>}

            {events.length === 0 && <p className="muted">No events yet.</p>}

            <div className="admin-event-list">
                {events.map((event) => {
                    const date = event.startsAt?.toDate
                        ? event.startsAt.toDate().toLocaleDateString()
                        : '—';
                    const isExpanded = expandedId === event.id;

                    return (
                        <div key={event.id} className="admin-event-card">
                            <div className="admin-event-header">
                                <div className="admin-event-info">
                                    <strong>{event.title}</strong>
                                    <span className="muted"> · {date} · {event.location}</span>
                                    {event.status === 'cancelled' && (
                                        <span className="badge badge-cancelled">Cancelled</span>
                                    )}
                                </div>
                                <div className="admin-event-actions">
                                    <button
                                        className="btn-secondary"
                                        onClick={() => toggleExpand(event.id)}
                                    >
                                        {isExpanded ? 'Hide comments' : 'Show comments'}
                                    </button>
                                    <button
                                        className="btn-danger"
                                        onClick={() => handleRemoveEvent(event)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="admin-comments">
                                    <h4>Comments ({comments.length})</h4>
                                    {comments.length === 0 && (
                                        <p className="muted">No comments.</p>
                                    )}
                                    {comments.map((c) => (
                                        <div key={c.id} className="admin-comment-item">
                                            <div>
                                                <strong>{c.userName}</strong>
                                                <span className="muted"> · {
                                                    c.createdAt?.toDate
                                                        ? c.createdAt.toDate().toLocaleString()
                                                        : ''
                                                }</span>
                                                <p>{c.text}</p>
                                            </div>
                                            <button
                                                className="btn-delete-comment"
                                                onClick={() => handleDeleteComment(c.id)}
                                                title="Delete comment"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
