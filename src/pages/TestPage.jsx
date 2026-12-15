import { useState } from 'react';
import ImageUpload from '../components/ImageUpload.jsx';
import CommentSection from '../components/CommentSection.jsx';

const TEST_EVENT_ID = 'SFSXca8Gm4d8tlr7lzNO';

/**
 * Temporary page for testing M4 components.
 * Route: /test  (remove before deployment)
 */
export default function TestPage() {
    const [uploadedUrl, setUploadedUrl] = useState('');

    return (
        <div className="card" style={{ maxWidth: 600, margin: '24px auto' }}>
            <h2>M4 Test Page</h2>

            {/* ── Image Upload ── */}
            <h3>Image Upload (Cloudinary)</h3>
            <ImageUpload
                label="Pick any image (max 5 MB)"
                onUploaded={(url) => setUploadedUrl(url)}
            />
            {uploadedUrl && (
                <p className="success" style={{ wordBreak: 'break-all' }}>
                    ✓ Uploaded: <a href={uploadedUrl} target="_blank" rel="noreferrer">{uploadedUrl}</a>
                </p>
            )}

            <hr style={{ margin: '28px 0' }} />

            {/* ── Comments ── */}
            <h3>Comments (live)</h3>
            <CommentSection eventId={TEST_EVENT_ID} />
        </div>
    );
}
