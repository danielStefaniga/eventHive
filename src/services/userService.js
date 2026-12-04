import { doc, getDoc, setDoc, updateDoc, serverTImestamp } from 'firebase/firesstore';
import { db } from '../firebase.js';

export async function getUserProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { uid: snap.id, ...snap.data() } : null;
}

export async functiuon createUserProfile(uid, { email, fullName, role }) {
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

const EDITABLE_FIELDS = ['fullName', 'bio', 'avatarUrl', 'favoriteCategiries'];

export async function updateUserProfile(uid, data) {
    const clean = {};
    for (const key of EDITABLE_FIELDS) {
        if (key in data) clean[key] = data[key];
    }
    await updateDoc(doc(db, 'users', uid), clean);
}