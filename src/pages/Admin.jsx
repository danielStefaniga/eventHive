import { useState, useEffect } from 'react';
import { subscribeToEvents, deleteEvent } from '../services/eventService.js';
import { subscribeToComments, deleteComment } from '../services/commentService.js';
import { subscribeToUsers, setUserRole } from '../services/userService.js';
import {
    findProfanity,
    approveEvent,
    rejectEvent,
} from '../services/moderationService.js';
import {
    sendEventRemovedEmail,
    sendEventRejectedEmail,
} from '../services/emailService.js';
import Loader from '../components/Loader.jsx';

function moderationLabel(status) {
    if (status === 'approved') return { text: 'Approved', cls: 'badge-approved' };
    if (status === 'rejected') return { text: 'Rejected', cls: 'badge-danger' };
    return { text: 'Pending review', cls: 'badge-pending' };
}

export default function Admin() {
    const [tab, setTab] = useState('events'); // 'events' | 'organizers'

    const [events, setEvents]         = useState([]);
    const [loading, setLoading]       = useState(true);
    const [expandedId, setExpandedId] = useState(null); // event whose comments are shown
    const [comments, setComments]     = useState([]);   // comments for expanded event
    const [actionMsg, setActionMsg]   = useState('');

    const [users, setUsers]           = useState([]);
    const [usersLoading, setUsersLoading] = useState(true);

    // Subscribe to all events
    useEffect(() => {
        const unsub = subscribeToEvents((evts) => {
            setEvents(evts);
            setLoading(false);
        });
        return unsub;
    }, []);

    // Subscribe to all users (for the organizers tab)
    useEffect(() => {
        const unsub = subscribeToUsers((us) => {
            setUsers(us);
            setUsersLoading(false);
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

    // ── Event actions ──

    async function handleRemoveEvent(event) {
        if (!window.confirm(`Remove "${event.title}"? This cannot be undone.`)) return;
        try {
            await deleteEvent(event.id);
            await sendEventRemovedEmail(event);
            flash(`"${event.title}" removed and organizer notified.`);
            if (expandedId === event.id) setExpandedId(null);
        } catch (err) {
            console.error('Remove event failed:', err);
            flash('Error removing event. See console.');
        }
    }

    async function handleApprove(event) {
        try {
            await approveEvent(event.id);
            flash(`"${event.title}" approved.`);
        } catch (err) {
            console.error('Approve event failed:', err);
            flash('Error approving event. See console.');
        }
    }

    async function handleReject(event) {
        const reason = window.prompt(
            `Reject "${event.title}"? Optionally enter a reason the organizer will see:`,
            'Inappropriate content'
        );
        if (reason === null) return; // cancelled
        try {
            await rejectEvent(event.id, reason.trim());
            await sendEventRejectedEmail(event, reason.trim());
            flash(`"${event.title}" rejected and organizer notified.`);
        } catch (err) {
            console.error('Reject event failed:', err);
            flash('Error rejecting event. See console.');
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

    // ── Organizer management ──

    async function handleRoleChange(u, role) {
        if (u.role === role) return;
        const prompt = role === 'organizer'
            ? `Make ${u.fullName} an organizer?`
            : `Remove organizer rights from ${u.fullName}?`;
        if (!window.confirm(prompt)) return;
        try {
            await setUserRole(u.uid, role);
            flash(
                role === 'organizer'
                    ? `${u.fullName} can now organize events.`
                    : `${u.fullName} is no longer an organizer.`
            );
        } catch (err) {
            console.error('Role change failed:', err);
            flash('Error changing role. See console.');
        }
    }

    if (loading) return <Loader />;

    const pendingCount = events.filter(
        (e) => (e.moderationStatus || 'pending') === 'pending'
    ).length;

    return (
        <div className="admin-page">
            <h1>Admin Panel</h1>

            <div className="admin-tabs">
                <button
                    className={tab === 'events' ? 'btn btn-primary' : 'btn btn-secondary'}
                    onClick={() => setTab('events')}
                >
                    Events {pendingCount > 0 && <span className="badge badge-pending">{pendingCount}</span>}
                </button>
                <button
                    className={tab === 'organizers' ? 'btn btn-primary' : 'btn btn-secondary'}
                    onClick={() => setTab('organizers')}
                >
                    Organizers
                </button>
            </div>

            {actionMsg && <p className="success-msg">{actionMsg}</p>}

            {tab === 'events' && (
                <EventsTab
                    events={events}
                    expandedId={expandedId}
                    comments={comments}
                    onToggleExpand={toggleExpand}
                    onRemove={handleRemoveEvent}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onDeleteComment={handleDeleteComment}
                />
            )}

            {tab === 'organizers' && (
                <OrganizersTab
                    users={users}
                    loading={usersLoading}
                    onRoleChange={handleRoleChange}
                />
            )}
        </div>
    );
}

function EventsTab({
    events, expandedId, comments,
    onToggleExpand, onRemove, onApprove, onReject, onDeleteComment,
}) {
    return (
        <>
            <p className="muted">{events.length} events in total.</p>
            {events.length === 0 && <p className="muted">No events yet.</p>}

            <div className="admin-event-list">
                {events.map((event) => {
                    const date = event.startsAt?.toDate
                        ? event.startsAt.toDate().toLocaleDateString()
                        : '—';
                    const isExpanded = expandedId === event.id;
                    const status = event.moderationStatus || 'pending';
                    const badge = moderationLabel(status);
                    const flagged = findProfanity(event);

                    return (
                        <div key={event.id} className="admin-event-card">
                            <div className="admin-event-header">
                                <div className="admin-event-info">
                                    <strong>{event.title}</strong>
                                    <span className="muted"> · {date} · {event.location}</span>
                                    {event.status === 'cancelled' && (
                                        <span className="badge badge-cancelled">Cancelled</span>
                                    )}
                                    <span className={`badge ${badge.cls}`}>{badge.text}</span>
                                </div>
                                <div className="admin-event-actions">
                                    {status !== 'approved' && (
                                        <button className="btn btn-success" onClick={() => onApprove(event)}>
                                            Approve
                                        </button>
                                    )}
                                    {status !== 'rejected' && (
                                        <button className="btn btn-secondary" onClick={() => onReject(event)}>
                                            Reject
                                        </button>
                                    )}
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => onToggleExpand(event.id)}
                                    >
                                        {isExpanded ? 'Hide comments' : 'Show comments'}
                                    </button>
                                    <button className="btn btn-danger" onClick={() => onRemove(event)}>
                                        Remove
                                    </button>
                                </div>
                            </div>

                            {flagged.length > 0 && (
                                <p className="moderation-flag">
                                    ⚠ Possible inappropriate language: {flagged.join(', ')} — please review.
                                </p>
                            )}

                            {status === 'rejected' && event.rejectionReason && (
                                <p className="muted">Rejection reason: {event.rejectionReason}</p>
                            )}

                            {event.description && (
                                <p className="admin-event-desc muted">{event.description}</p>
                            )}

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
                                                onClick={() => onDeleteComment(c.id)}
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
        </>
    );
}

function OrganizersTab({ users, loading, onRoleChange }) {
    if (loading) return <Loader />;

    return (
        <>
            <p className="muted">
                Choose who can organize events. Admins are managed separately.
            </p>
            {users.length === 0 && <p className="muted">No users yet.</p>}

            <div className="admin-user-list">
                {users.map((u) => (
                    <div key={u.uid} className="admin-user-row">
                        <div className="admin-user-info">
                            <strong>{u.fullName}</strong>
                            <span className="muted"> · {u.email}</span>
                            <span className={`badge badge-role-${u.role}`}>{u.role}</span>
                        </div>
                        <div className="admin-user-actions">
                            {u.role === 'admin' ? (
                                <span className="muted">Admin</span>
                            ) : u.role === 'organizer' ? (
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => onRoleChange(u, 'attendee')}
                                >
                                    Remove organizer
                                </button>
                            ) : (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => onRoleChange(u, 'organizer')}
                                >
                                    Make organizer
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}
