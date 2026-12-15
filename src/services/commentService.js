import {
    collection,
    doc,
    addDoc,
    deleteDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';

function toComment(snap) {
    return { id: snap.id, ...snap.data() };
}

// Listens to comments for one event, ordered oldest first
export function subscribeToComments(eventId, cb) {
    const q = query(
        collection(db, 'events', eventId, 'comments'),
        orderBy('createdAt')
    );
    return onSnapshot(
        q,
        (snap) => cb(snap.docs.map(toComment)),
        (err) => {
            console.error('subscribeToComments failed:', err);
            cb([]);
        }
    );
}

export async function addComment(eventId, user, profile, text) {
    await addDoc(collection(db, 'events', eventId, 'comments'), {
        userId:       user.uid,
        userName:     profile.fullName,
        userAvatarUrl: profile.avatarUrl || '',
        text,
        createdAt: serverTimestamp(),
    });
}

export async function deleteComment(eventId, commentId) {
    await deleteDoc(doc(db, 'events', eventId, 'comments', commentId));
}
