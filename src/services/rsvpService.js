import {
    collection,
    getDocs,
    query,
    where,
    limit,
} from 'firebase/firestore';
import { db } from '../firebase.js';

/**
 * Returns true if the given user has an RSVP for the given event.
 *
 * RSVPs live in a top-level `rsvps` collection, one document per
 * (eventId, userId) pair — the same shape eventService.deleteEvent cleans up.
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
