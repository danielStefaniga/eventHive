import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { subscribeToPhotos, addPhoto } from '../services/photoService.js';
import { hasUserRsvp } from '../services/rsvpService.js';
import { uploadImage } from '../services/imageService.js';

/**
 * Props:
 *   event  – the full event object (needs event.id and event.startsAt)
 */
export default function PhotoGallery({ event }) {
    const { user, profile } = useAuth();
    const [photos, setPhotos]       = useState([]);
    const [canUpload, setCanUpload] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError]         = useState('');

    const eventEnded = event?.startsAt?.toDate
        ? event.startsAt.toDate() < new Date()
        : false;

    // Subscribe to photos
    useEffect(() => {
        if (!event?.id) return;
        const unsub = subscribeToPhotos(event.id, setPhotos);
        return unsub;
    }, [event?.id]);

    // Check if logged-in user attended (and event has ended)
    useEffect(() => {
        if (!user || !event?.id || !eventEnded) {
            setCanUpload(false);
            return;
        }
        hasUserRsvp(event.id, user.uid).then(setCanUpload);
    }, [user, event?.id, eventEnded]);

    async function handleFileChange(e) {
        const file = e.target.files[0];
        if (!file) return;
        setError('');
        setUploading(true);
        try {
            const url = await uploadImage(file);
            await addPhoto(event.id, user, profile, url);
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
            // Reset input so the same file can be re-selected
            e.target.value = '';
        }
    }

    return (
        <section className="photo-gallery">
            <h3>Photos ({photos.length})</h3>

            {!eventEnded && (
                <p className="muted">Photos can be uploaded after the event ends.</p>
            )}

            {eventEnded && canUpload && (
                <div className="photo-upload">
                    <label className="btn-secondary">
                        {uploading ? 'Uploading…' : '+ Add photo'}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            disabled={uploading}
                            style={{ display: 'none' }}
                        />
                    </label>
                    {error && <p className="error">{error}</p>}
                </div>
            )}

            {photos.length === 0
                ? <p className="muted">No photos yet.</p>
                : (
                    <div className="photo-grid">
                        {photos.map((p) => (
                            <div key={p.id} className="photo-item">
                                <img src={p.url} alt={`Photo by ${p.userName}`} />
                                <span className="photo-credit">{p.userName}</span>
                            </div>
                        ))}
                    </div>
                )
            }
        </section>
    );
}
