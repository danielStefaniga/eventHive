import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase.js';

const AuthContext = createContext({ user: null, profile: null, loading: true });

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let unsubscribeProfile = null;

        const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
            if (unsubscribeProfile) {
                unsubscribeProfile();
                unsubscribeProfile = null;
            }

            if (!firebaseUser) {
                setUser(null);
                setProfile(null);
                setLoading(false);
                return;
            }

            setUser(firebaseUser);
            setLoading(true);

            unsubscribeProfile = onSnapshot(
                doc(db, 'users', firebaseUser.uid),
                (snap) => {
                    setProfile(snap.exists() ? { uid: snap.id, ...snap.data() } : null);
                    setLoading(false);
                },
                (error) => {
                    console.error('Could not load the profile:', error);
                    setProfile(null);
                    setLoading(false);
                }
            );
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribeProfile) unsubscribeProfile();
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, profile, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
