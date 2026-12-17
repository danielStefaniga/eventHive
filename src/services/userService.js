import {
    collection,
    doc,
    getDoc,
    onSnapshot,
    query,
    orderBy,
    setDoc,
    updateDoc,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';

export async function getUserProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { uid: snap.id, ...snap.data() } : null;
}

export async function createUserProfile(uid, { email, fullName, role }) {
    const profile = {
        uid,
        email,
        fullName,
        role,
        bio: '',
        avatarUrl: '',
        favoriteCategories: [],
    };
    await setDoc(doc(db, 'users', uid), { ...profile, createdAt: serverTimestamp() });
    return profile;
}

const EDITABLE_FIELDS = ['fullName', 'bio', 'avatarUrl', 'favoriteCategories'];

export async function updateUserProfile(uid, data) {
    const clean = {};
    for (const key of EDITABLE_FIELDS) {
        if (key in data) clean[key] = data[key];
    }
    await updateDoc(doc(db, 'users', uid), clean);
}

// ── Admin: manage who can organize events (UC: admin controls organizers) ──

// Admins may move users between these two roles. Admin role itself is not
// grantable from the UI to avoid an admin accidentally locking everyone out.
const ADMIN_ASSIGNABLE_ROLES = ['attendee', 'organizer'];

// Live list of all users, ordered by name, for the admin panel.
export function subscribeToUsers(cb) {
    const q = query(collection(db, 'users'), orderBy('fullName'));
    return onSnapshot(
        q,
        (snap) => cb(snap.docs.map((d) => ({ uid: d.id, ...d.data() }))),
        (error) => {
            console.error('subscribeToUsers failed:', error);
            cb([]);
        }
    );
}

/**
 * Sets a user's role. Only 'attendee' and 'organizer' are assignable here.
 * @param {string} uid
 * @param {'attendee'|'organizer'} role
 */
export async function setUserRole(uid, role) {
    if (!ADMIN_ASSIGNABLE_ROLES.includes(role)) {
        throw new Error('Role must be "attendee" or "organizer".');
    }
    await updateDoc(doc(db, 'users', uid), { role });
}
