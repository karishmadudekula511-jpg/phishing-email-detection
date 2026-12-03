import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  signOut
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App using provisioned config
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Provider configured with Gmail readonly scope
export const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/gmail.readonly');

// In-memory token storage (MANDATORY: Never store access token in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Gmail OAuth access token from Google.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.warn('Google Sign In error:', error);

    // Provide friendly, actionable guidance for common OAuth / Firebase issues
    if (error?.code === 'auth/unauthorized-domain') {
      const customErr: any = new Error(
        "Google Sign-In: 'localhost' is not in this Firebase project's Authorized Domains list. Use '⚡ 1-Click Connect Demo Mailbox' below to test scanning immediately, or add localhost in Firebase Console -> Authentication -> Settings."
      );
      customErr.code = 'auth/unauthorized-domain';
      throw customErr;
    } else if (error?.code === 'auth/popup-blocked') {
      const customErr: any = new Error(
        "Sign-in pop-up was blocked by your browser. Please allow pop-ups for localhost, or use '⚡ 1-Click Connect Demo Mailbox'."
      );
      customErr.code = 'auth/popup-blocked';
      throw customErr;
    } else if (error?.code === 'auth/popup-closed-by-user') {
      const customErr: any = new Error('Sign-in window was closed before completing Google authorization.');
      customErr.code = 'auth/popup-closed-by-user';
      throw customErr;
    }

    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};
