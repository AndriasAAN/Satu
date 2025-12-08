
'use client';
    
import {
  User, // The User type from the Firebase Auth SDK
  onAuthStateChanged, // The function to listen for auth state changes
} from 'firebase/auth';
import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase'; // Using the useAuth hook from your provider

/**
 * Interface for the return value of the useUser hook.
 */
export interface UseUserResult {
  user: User | null;     // The authenticated user object, or null
  isUserLoading: boolean; // True while checking the initial auth state
  userError: Error | null; // Any error that occurred during auth state listening
}

/**
 * A React hook for accessing the current authenticated user's state.
 * It abstracts the onAuthStateChanged listener logic.
 *
 * This hook should be used within a component that is a child of the FirebaseProvider
 * to ensure the Firebase Auth instance is available via the useAuth() hook.
 *
 * @returns {UseUserResult} An object containing the user, loading state, and error state.
 */
export function useUser(): UseUserResult {
  const auth = useAuth(); // Get the auth instance from your context provider

  const [user, setUser] = useState<User | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [userError, setUserError] = useState<Error | null>(null);

  useEffect(() => {
    // If there is no auth instance, we can't determine the user state.
    // Set loading to false and return.
    if (!auth) {
      setIsUserLoading(false);
      return;
    }

    // Subscribe to the authentication state change.
    // onAuthStateChanged returns an unsubscribe function.
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        // When the auth state is determined, update the state.
        setUser(firebaseUser); // This will be the user object or null
        setIsUserLoading(false); // Set loading to false
      },
      (error) => {
        // If there's an error with the listener itself.
        console.error("useUser: Error in onAuthStateChanged listener:", error);
        setUserError(error);
        setIsUserLoading(false);
      }
    );

    // Return the unsubscribe function to be called on component unmount.
    // This prevents memory leaks.
    return () => unsubscribe();
  }, [auth]); // Re-run the effect if the auth instance changes.

  return { user, isUserLoading, userError };
}
