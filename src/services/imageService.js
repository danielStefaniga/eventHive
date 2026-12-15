const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Uploads a file to Cloudinary using an unsigned preset.
 * @param {File} file
 * @returns {Promise<string>} the public URL of the uploaded image
 */
export async function uploadImage(file) {
    if (!file) throw new Error('No file provided.');

    if (!file.type.startsWith('image/')) {
        throw new Error('Only image files are allowed (jpg, png, gif, webp…).');
    }

    if (file.size > MAX_SIZE_BYTES) {
        throw new Error('Image is too large. Maximum size is 5 MB.');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    const res = await fetch(UPLOAD_URL, { method: 'POST', body: formData });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || 'Upload failed. Try again.');
    }

    const data = await res.json();
    return data.secure_url; // https://res.cloudinary.com/...
}
