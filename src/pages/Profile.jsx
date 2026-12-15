import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { updateUserProfile } from '../services/userService.js';
import ImageUpload from '../components/ImageUpload.jsx';
import { CATEGORIES } from '../constants.js';

export default function Profile() {
    const { user, profile } = useAuth();

    const [fullName, setFullName] = useState(profile.fullName || '');
    const [bio, setBio] = useState(profile.bio || '');
    const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
    const [favorites, setFavorites] = useState(profile.favoriteCategories || []);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    function toggleCategory(category) {
        setFavorites((prev) =>
            prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
        );
    }

    async function handleSave(e) {
        e.preventDefault();
        setMessage(null);

        if(!fullName.trim()) {
            setMessage({ type: 'error', text: 'Full name cannot be empty.' });
            return;
        }

        setSaving(true);
        try {
            await updateUserProfile(user.uid, {
                fullName: fullName.trim(),
                bio: bio.trim(),
                avatarUrl,
                favoriteCategories: favorites,
            });
            setMessage( { type: 'success', text: 'Profile saved.' });
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Could not save your profile. Please try again.' });
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="card auth-card" style={{ maxWidth: 560 }}>
            <h1>My Profile</h1>
            <p className="muted">
                {profile.email} <span className="badge">{profile.role}</span>
            </p>

            {message && <p className={message.type}>{message.text}</p>}

            <form onSubmit={handleSave}>
                {/* UC2: name, bio, avatar */}
                {avatarUrl && <img className="avatar-large" src={avatarUrl} alt="Your avatar" />}
                <ImageUpload currentUrl={avatarUrl} onUploaded={setAvatarUrl} label="Profile picture" />

                <div className="form-group">
                    <label htmlFor="fullName">Full name</label>
                    <input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>

                <div className="form-group">
                    <label htmlFor="bio">Short bio</label>
                    <textarea id="bio" maxLength={300} value={bio} onChange={(e) => setBio(e.target.value )} />
                    <small className="muted">{bio.length}/300</small>
                </div>

                {/* UC3: favorite categories (Home highlights these events) */}
                <div className="form-group">
                    <label>Favorite categories</label>
                    <div className="chips">
                        {CATEGORIES.map((category) => (
                            <button
                                type="button"
                                key={category}
                                className={`chip ${favorites.includes(category) ? 'chip-active' : ''}`}
                                onClick={() => toggleCategory(category)}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>

                <button className="btn btn-primary btn-block" type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save changes'}
                </button>
                <p className="muted">A new picture is only stored after you press "Save changes".</p>
            </form>
        </div>
    );    
}