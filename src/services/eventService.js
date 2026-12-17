import {
    collection,
    doc,
    addDoc,
    updateDoc,
    getDocs,
    onSnapshot,
    query,
    where,
    orderBy,
    writeBatch,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';

function toEvent(snap) {
    return { id: snap.id, ...snap.data() };
}

export function subscribeToEvents(cb) {
    const q = query(collection(db, 'events'), orderBy('startsAt'));
    return onSnapshot(
        q,
        (snap) => cb(snap.docs.map(toEvent)),
        (error) => {
            console.error('subscribeToEvents failed:', error);
            cb([]);
        }
    );
}

export function subscribeToEvent(id, cb) {
    return onSnapshot(
        doc(db, 'events', id),
        (snap) => cb(snap.exists() ? toEvent(snap) : null),
        (error) => {
            console.error('subscribeToEvent failed:', error);
            cb(null);
        }
    );
}

export function subscribeToOrganizerEvents(organizerId, cb) {
    const q = query(collection(db, 'events'), where('organizerId', '==', organizerId));
    return onSnapshot(
        q,
        (snap) => {
            const events = snap.docs.map(toEvent);
            events.sort((a, b) => (a.startsAt?.seconds || 0) - (b.startsAt?.seconds || 0));
            cb(events);
        },
        (error) => {
            console.error('subscribeToOrganizerEvents failed:', error);
            cb([]);
        }
    );
}

export async function createEvent(eventData, profile) {
    const ref = await addDoc(collection(db, 'events'), {
        ...eventData,
        organizerId: profile.uid,
        organizerName: profile.fullName,
        organizerEmail: profile.email,
        status: 'active',
        moderationStatus: 'pending',
        attendeeCount: 0,
        createdAt: serverTimestamp(),
    });
    return ref.id;
}

export async function updateEvent(id, data) {
    await updateDoc(doc(db, 'events', id), data);
}

export async function cancelEvent(id) {
    await updateDoc(doc(db, 'events', id), { status: 'cancelled' });
}

export async function deleteEvent(id) {
    const batch = writeBatch(db);
    const rsvpSnap = await getDocs(
        query(collection(db, 'rsvps'), where('eventId', '==', id))
    );
    rsvpSnap.forEach((rsvp) => batch.delete(rsvp.ref));
    batch.delete(doc(db, 'events', id));
    await batch.commit();
}
