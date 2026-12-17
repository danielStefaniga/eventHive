import {
    collection,
    doc,
    getDocs,
    onSnapshot,
    query,
    where,
    limit,
    runTransaction,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';


function rsvpId(eventId, userId) {
    return `${eventId}_${userId}`;
}


export async function rsvpToEvent(event, user, profile) {
    const eventRef = doc(db, 'events', event.id);
    const rsvpRef = doc(db, 'rsvps', rsvpId(event.id, user.uid));

    await runTransaction(db, async (tx) => {
        const eventSnap = await tx.get(eventRef);
        const rsvpSnap = await tx.get(rsvpRef);

        if (!eventSnap.exists()) throw new Error('This event no longer exists.');
        const data = eventSnap.data();

        if (data.status === 'cancelled') throw new Error('This event was cancelled.');
        if (data.startsAt?.toDate && data.startsAt.toDate() < new Date()) {
            throw new Error('This event has already ended.');
        }
        if (rsvpSnap.exists()) throw new Error('You already joined this event.');

        const count = data.attendeeCount || 0;
        if (data.capacity != null && count >= data.capacity) {
            throw new Error('Sorry, this event is full.');
        }

        tx.set(rsvpRef, {
            eventId: event.id,
            userId: user.uid,
            userEmail: profile?.email || user.email || '',
            userName: profile?.fullName || user.displayName || '',
            createdAt: serverTimestamp(),
        });
        tx.update(eventRef, { attendeeCount: count + 1 });
    });
}


export async function cancelRsvp(eventId, userId) {
    const eventRef = doc(db, 'events', eventId);
    const rsvpRef = doc(db, 'rsvps', rsvpId(eventId, userId));

    await runTransaction(db, async (tx) => {
        const eventSnap = await tx.get(eventRef);
        const rsvpSnap = await tx.get(rsvpRef);

        if (!rsvpSnap.exists()) throw new Error('You have no spot to cancel.');

        tx.delete(rsvpRef);
        if (eventSnap.exists()) {
            const count = eventSnap.data().attendeeCount || 0;
            tx.update(eventRef, { attendeeCount: Math.max(0, count - 1) });
        }
    });
}


export function subscribeToUserRsvps(userId, cb) {
    const q = query(collection(db, 'rsvps'), where('userId', '==', userId));
    return onSnapshot(
        q,
        (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (error) => {
            console.error('subscribeToUserRsvps failed:', error);
            cb([]);
        }
    );
}


export async function getEventRsvps(eventId) {
    const snap = await getDocs(
        query(collection(db, 'rsvps'), where('eventId', '==', eventId))
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/**
 * Returns true if the given user has an RSVP for the given event.
 * (Written by M4 for the photo upload check, kept exactly as it was.)
 *
 * RSVPs live in a top-level `rsvps` collection, one document per
 * (eventId, userId) pair, the same shape eventService.deleteEvent cleans up.
 *
 * @param {string} eventId
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
export async function hasUserRsvp(eventId, userId) {
    if (!eventId || !userId) return false;

    const q = query(
        collection(db, 'rsvps'),
        where('eventId', '==', eventId),
        where('userId', '==', userId),
        limit(1)
    );

    try {
        const snap = await getDocs(q);
        return !snap.empty;
    } catch (err) {
        console.error('hasUserRsvp failed:', err);
        return false;
    }
}