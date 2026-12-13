import { useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import { CATEGORIES } from '../constants.js';
import ImageUpload from './ImageUpload.jsx';

function timestampToInput(ts) {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
}

export default function EventForm({ initial, minCapacity = 0, submitLabel = 'Save', busy = false, onSubmit }) {
    const [title, setTitle] = useState(initial?.title || '');
    const [description, setDescription] = useState(initial?.description || '');
    const [category, setCategory] = useState(initial?.category || CATEGORIES[0]);
    const [startsAt, setStartsAt] = useState(timestampToInput(initial?.startsAt));
    const [location, setLocation] = useState(initial?.location || '');
    const [capacity, setCapacity] = useState(
        initial?.capacity === null || initial?.capacity === undefined ? '' : String(initial.capacity)
    );
    const [posterUrl, setPosterUrl] = useState(initial?.posterUrl || '');
    const [error, setError] = useState('');

    function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            setError('Please enter a title.');
            return;
        }
        if (!startsAt) {
            setError('Please choose a date and time.');
            return;
        }
        const when = new Date(startsAt);
        if (when.getTime() <= Date.now()) {
            setError('The date and time must be in the future.');
            return;
        }

        let capacityValue = null;
        if (capacity.trim() !== '') {
            const n = Number(capacity);
            if (!Number.isInteger(n) || n < 1) {
                setError('Capacity must be a positive whole number, or leave it empty for unlimited.');
                return;
            }
            if (n < minCapacity) {
                setError(`Capacity cannot be lower than the ${minCapacity} people already signed up.`);
                return;
            }
            capacityValue = n;
        }

        onSubmit({
            title: title.trim(),
            description: description.trim(),
            category,
            startsAt: Timestamp.fromDate(when),
            location: location.trim(),
            capacity: capacityValue,
            posterUrl: posterUrl || '',
        });
    }

    return (
        <form onSubmit={handleSubmit}>
            {error && <p className="error">{error}</p>}

            <div className="form-group">
                <label htmlFor="title">Title</label>
                <input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div className="form-group">
                <label htmlFor="category">Category</label>
                <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="startsAt">Date and time</label>
                <input
                    id="startsAt"
                    type="datetime-local"
                    required
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                />
            </div>

            <div className="form-group">
                <label htmlFor="location">Location</label>
                <input id="location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>

            <div className="form-group">
                <label htmlFor="capacity">Capacity</label>
                <input
                    id="capacity"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Leave empty for unlimited"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                />
            </div>

            <ImageUpload currentUrl={posterUrl} onUploaded={setPosterUrl} label="Poster" />

            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
                {busy ? 'Saving...' : submitLabel}
            </button>
        </form>
    );
}
