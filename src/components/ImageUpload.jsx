import { useState} from 'react';

export default function ImageUpload({ currentUrl, onUploaded, label = 'Image'}) {
    const [url, setUrl] = useState(currentUrl || '');

    function handleChange(e) {
        setUrl(e.target.value);
        onUploaded(e.target.value);
    }

    return (
        <div className="form-group">
            <label>{label} (temporary: paste an image URL)</label>
            <input type="url" value={url} onChange={handleChange} placeholder="https://..." />
            {url && <img src={url} alt="preview" style={{ maxWidth: 160, borderRadius: 8}} />}
        </div>
    );
}