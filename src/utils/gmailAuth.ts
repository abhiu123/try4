/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import firebaseConfigJson from '../../firebase-applet-config.json';

// Safe loading of environment variables
const metaEnv = (import.meta as any).env || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || firebaseConfigJson.apiKey,
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigJson.authDomain,
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || firebaseConfigJson.projectId,
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigJson.storageBucket,
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigJson.messagingSenderId,
  appId: metaEnv.VITE_FIREBASE_APP_ID || firebaseConfigJson.appId,
};

// Ensure Firebase app is initialized (avoid duplicate apps)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Request the Gmail send scope
provider.addScope('https://www.googleapis.com/auth/gmail.send');
// Also request profile/email scopes just to be sure we can read the email
provider.addScope('https://www.googleapis.com/auth/userinfo.email');

/**
 * Sign in the user with Google and retrieve their user info and Gmail API access token.
 */
export const googleSignInForGmail = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve Google OAuth access token.');
    }
    return { user: result.user, accessToken: credential.accessToken };
  } catch (error: any) {
    console.error('Google Sign-In Error:', error);
    throw error;
  }
};

/**
 * Sends a recovery email with Gmail API via the backend proxy.
 * Uses the user's Google access token to authenticate on their behalf.
 */
export const sendRecoveryEmail = async (
  accessToken: string,
  toEmail: string,
  otpCode: string
): Promise<boolean> => {
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ accessToken, toEmail, otpCode })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Proxy Email Error Response:', errorData);
      throw new Error(errorData?.error || 'Failed to send message via server security proxy.');
    }

    return true;
  } catch (error: any) {
    console.error('Error sending email through security proxy:', error);
    throw error;
  }
};
