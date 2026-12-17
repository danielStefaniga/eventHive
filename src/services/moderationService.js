import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase.js';

/**
 * Event moderation (UC: admin checks an event is appropriate before it goes live).
 *
 * Events carry a `moderationStatus` field:
 *   'pending'  – newly created, awaiting admin review (default)
 *   'approved' – reviewed and allowed to appear to attendees
 *   'rejected' – reviewed and blocked (e.g. vulgar / inappropriate content)
 *
 * The content screen below is a first-pass helper, not a guarantee. It flags
 * obvious profanity so an admin's attention is drawn to it; the admin still
 * makes the final call.
 */

// Base word list. Kept deliberately small and matched whole-word so ordinary
// words that merely contain these letters (e.g. "class", "assess") are safe.
const PROFANITY = [
    'fuck', 'shit', 'bitch', 'bastard', 'asshole', 'dick', 'cunt',
    'piss', 'slut', 'whore', 'nigger', 'faggot', 'retard', 'damn',
];

// Common leetspeak substitutions so "sh1t" / "f*ck" still get caught.
function normalize(text) {
    return String(text)
        .toLowerCase()
        .replace(/[@4]/g, 'a')
        .replace(/[1!|]/g, 'i')
        .replace(/[3]/g, 'e')
        .replace(/[0]/g, 'o')
        .replace(/[$5]/g, 's')
        .replace(/[*]/g, '');
}

/**
 * Scans the text fields of an event for flagged words.
 * @param {object} event – expects { title, description, location }
 * @returns {string[]} the distinct flagged words found (empty if clean)
 */
export function findProfanity(event) {
    if (!event) return [];
    const haystack = normalize(
        [event.title, event.description, event.location].filter(Boolean).join(' ')
    );
    const found = new Set();
    for (const word of PROFANITY) {
        const re = new RegExp(`\\b${word}\\b`, 'i');
        if (re.test(haystack)) found.add(word);
    }
    return [...found];
}

/** Convenience boolean wrapper around findProfanity. */
export function isEventClean(event) {
    return findProfanity(event).length === 0;
}

/** Admin approves an event so it can be shown to attendees. */
export async function approveEvent(eventId) {
    await updateDoc(doc(db, 'events', eventId), {
        moderationStatus: 'approved',
        reviewedAt: serverTimestamp(),
    });
}

/**
 * Admin rejects an event (e.g. inappropriate content).
 * @param {string} eventId
 * @param {string} [reason] – optional note stored on the event
 */
export async function rejectEvent(eventId, reason = '') {
    await updateDoc(doc(db, 'events', eventId), {
        moderationStatus: 'rejected',
        rejectionReason: reason,
        reviewedAt: serverTimestamp(),
    });
}
