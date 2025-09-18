import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { createUserWithEmailAndPassword, signInWithCustomToken } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Set up axios interceptor to include token in requests
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
    }, [token]);

    // Check if user is authenticated on app load
    useEffect(() => {
        const checkAuth = async () => {
            if (token) {
                try {
                    const response = await axios.get('http://localhost:5000/api/users/me', {
                        timeout: 5000 // 5 second timeout
                    });
                    setCurrentUser(response.data);
                } catch (error) {
                    console.error('Auth check failed:', error);
                    // Only log out if it's a 401/403 error, not network/server errors
                    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
                        localStorage.removeItem('token');
                        setToken(null);
                        setCurrentUser(null);
                    } else {
                        // For network/server errors, keep the user logged in
                        console.log('Server error, keeping user logged in');
                    }
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, [token]);

    const login = async (email, password) => {
        try {
            const response = await axios.post('http://localhost:5000/api/auth/login', {
                email,
                password
            });

            const { token: customToken, user } = response.data;
            // Sign in to Firebase with the custom token
            const firebaseUserCredential = await signInWithCustomToken(auth, customToken);
            const firebaseUser = firebaseUserCredential.user;
            // Get the Firebase ID token
            const idToken = await firebaseUser.getIdToken();
            localStorage.setItem('token', idToken);
            setToken(idToken);
            setCurrentUser(user);
            return response.data;
        } catch (error) {
            throw error;
        }
    };

    const register = async (email, password, name) => {
        try {
            // 1. Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // 2. Save metadata in Firestore
            await setDoc(doc(db, 'users', user.uid), {
                name,
                email,
                created_at: new Date(),
                preferences: {
                    language: 'en',
                    units: 'metric'
                },
                role: 'user'
            });

            // 3. Get Firebase ID token
            const idToken = await user.getIdToken();
            localStorage.setItem('token', idToken);
            setToken(idToken);
            setCurrentUser({ uid: user.uid, email, name });
            return { user: { uid: user.uid, email, name } };
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setCurrentUser(null);
        delete axios.defaults.headers.common['Authorization'];
    };

    const value = {
        currentUser,
        login,
        register,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
} 