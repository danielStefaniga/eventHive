import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
} from 'firebase/auth';
import { auth, googleProvider} from '../firebase.js';
import { createUserProfile, getUserProfile } from './userService.js';

const SELECTABLE_ROLES = ['attendee', 'organizer'];

function assertSelectableRole(role) {
    if (!SELECTABLE_ROLES.includes(role)) {
        throw new Error('Please choose a valid role.');
    }
}

export async function registerWithEmail({ email, password, fullName, role }) {
    assertSelectableRole(role);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return createUserProfile(cred.user.uid, { email, fullName: fullName.trim(), role});
}

export async function loginWithEmail(email, password) {
    await signInWithEmailAndPassword(auth, email, password);
}

export async function loginWithGoogle() {
    const cred = await signInWithPopup(auth, googleProvider);
    const existing = await getUserProfile(cred.user.uid);
    return { isNewUser: existing === null };
}

export async function completeProfile(uid, { fullName, role }) {
    assertSelectableRole(role);
    const current = auth.currentUser;
    if (!current || current.uid !== uid) {
        throw new Error('You are not signed in.');
    }
    return createUserProfile(uid, { email: current.email, fullName: fullName.trim(), role });
}

export async function logout() {
    await signOut(auth);
}

export function getAuthErrorMessage(error) {
    const messages = {
        'auth/invalid-credential': 'Wrong email or password.',
        'auth/wrong-password': 'Wrong email or password.',
        'auth/user-not-found': 'Wrong email or password.',
        'auth/invalid-email': 'This email address is not valid.',
        'auth/email-already-in-use': 'An account with this email already exists.',
        'auth/weak-password': 'The password must have at least 6 characters.',
        'auth/popup-closed-by-user': 'The Google window was closed before finishing.',
        'auth/cancelled-popup-request': 'The Google window was closed befpre finishing.',
        'auth/popup-blocked': 'Your browser blocked the Google window. Allow popups and try again',
        'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
        'auth/network-request-failed': 'Network problem. Check your connection.',
    };
    return messages[error?.code] || error?.message || 'Something went wrong. Please try again.';
}