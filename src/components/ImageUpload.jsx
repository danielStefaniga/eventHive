import { useState } from 'react';
import { uploadImage } from '../services/imageService.js';

/**
 * Reusable image upload component backed by Cloudinary.
 * Props:
 *   currentUrl  – existing image URL to show as preview (optional)
 *   onUploaded  – callback(url) called after a successful upload
 *   label       – field label text (default "Image")
 */
export default function ImageUpload({ currentUrl, onUploaded, label = 'Image' }) {
    const [preview, setPreview] = useState(currentUrl || '');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleFileChange(e) {
        const file = e.target.files[0];
        if (!file) return;

        setError('');
        setLoading(true);

        try {
            const url = await uploadImage(file);
            setPreview(url);
            onUploaded(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="form-group">
            <label>{label}</label>

            <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={loading}
            />

            {loading && <p className="muted">Uploading…</p>}
            {error && <p className="error">{error}</p>}

            {preview && !loading && (
                <img
                    src={preview}
                    alt="preview"
                    style={{ maxWidth: 200, borderRadius: 8, marginTop: 6 }}
                />
            )}
        </div>
    );
}
