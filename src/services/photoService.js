import {
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';

function toPhoto(snap) {
    return { id: snap.id, ...snap.data() };
}

// Listens to photos for one event, newest first
export function subscribeToPhotos(eventId, cb) {
    const q = query(
        collection(db, 'events', eventId, 'photos'),
        orderBy('createdAt', 'desc')
    );
    return onSnapshot(
        q,
        (snap) => cb(snap.docs.map(toPhoto)),
        (err) => {
            console.error('subscribeToPhotos failed:', err);
            cb([]);
        }
    );
}

export async function addPhoto(eventId, user, profile, url) {
    await addDoc(collection(db, 'events', eventId, 'photos'), {
        userId:   user.uid,
        userName: profile.fullName,
        url,
        createdAt: serverTimestamp(),
    });
}
