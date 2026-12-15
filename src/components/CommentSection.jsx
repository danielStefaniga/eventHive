import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToComments, addComment, deleteComment } from '../services/commentService.js';

const MAX_LENGTH = 500;

export default function CommentSection({ eventId }) {
    const { user, profile } = useAuth();
    const [comments, setComments]   = useState([]);
    const [text, setText]           = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError]         = useState('');
    const bottomRef = useRef(null);

    // Subscribe to live comments
    useEffect(() => {
        if (!eventId) return;
        const unsub = subscribeToComments(eventId, setComments);
        return unsub;
    }, [eventId]);

    // Scroll to bottom when new comments arrive
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comments]);

    async function handleSubmit(e) {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;
        setError('');
        setSubmitting(true);
        try {
            await addComment(eventId, user, profile, trimmed);
            setText('');
        } catch (err) {
            setError('Could not post comment. Please try again.');
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(commentId) {
        try {
            await deleteComment(eventId, commentId);
        } catch (err) {
            console.error('Delete comment failed:', err);
        }
    }

    const isAdmin = profile?.role === 'admin';

    return (
        <section className="comment-section">
            <h3>Comments ({comments.length})</h3>

            <div className="comment-list">
                {comments.length === 0 && (
                    <p className="muted">No comments yet. Be the first!</p>
                )}
                {comments.map((c) => (
                    <div key={c.id} className="comment-item">
                        <div className="comment-avatar">
                            {c.userAvatarUrl
                                ? <img src={c.userAvatarUrl} alt={c.userName} />
                                : <span className="avatar-placeholder">{c.userName?.[0]?.toUpperCase()}</span>
                            }
                        </div>
                        <div className="comment-body">
                            <div className="comment-header">
                                <strong>{c.userName}</strong>
                                <span className="muted comment-date">
                                    {c.createdAt?.toDate
                                        ? c.createdAt.toDate().toLocaleString()
                                        : ''}
                                </span>
                            </div>
                            <p className="comment-text">{c.text}</p>
                        </div>
                        {/* Owner or admin can delete */}
                        {(user?.uid === c.userId || isAdmin) && (
                            <button
                                className="btn-delete-comment"
                                onClick={() => handleDelete(c.id)}
                                title="Delete comment"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            {user && (
                <form className="comment-form" onSubmit={handleSubmit}>
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        maxLength={MAX_LENGTH}
                        placeholder="Write a comment…"
                        rows={3}
                        disabled={submitting}
                    />
                    <div className="comment-form-footer">
                        <span className="muted">{text.length}/{MAX_LENGTH}</span>
                        <button type="submit" className="btn-primary" disabled={submitting || !text.trim()}>
                            {submitting ? 'Posting…' : 'Post'}
                        </button>
                    </div>
                    {error && <p className="error">{error}</p>}
                </form>
            )}

            {!user && <p className="muted">Log in to leave a comment.</p>}
        </section>
    );
}
