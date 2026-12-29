// Google sign-in and Firestore saves for the website version of The System.
// Used only when js/firebase-config.js has a config and the page is not
// running inside claude.ai (there, the claude.ai account and database are used).
import { firebaseConfig } from './firebase-config.js';

let F = null;      // the Firebase module, loaded only when needed
let auth = null;
let fs = null;

export const enabled = () => !!firebaseConfig?.apiKey && !window.claude;

async function load() {
  if (F) return F;
  F = await import('./vendor/firebase.js');
  const app = F.initializeApp(firebaseConfig);
  auth = F.getAuth(app);
  fs = F.getFirestore(app);
  return F;
}

// The loaded Firebase module and database, for friends.js
export async function kit() { await load(); return { F, fs }; }

const person = u => (u ? { uid: u.uid, name: u.displayName || '', email: u.email || '' } : null);

// onUser(user or null) runs now and every time the account changes
export async function watch(onUser, onError) {
  try { await load(); } catch (e) { onError({ code: 'load-failed' }); return; }
  // Finishes a sign-in that went through a full-page redirect
  F.getRedirectResult(auth).catch(onError);
  F.onAuthStateChanged(auth, u => onUser(person(u)));
}

export async function signIn() {
  await load();
  const provider = new F.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await F.signInWithPopup(auth, provider);
  } catch (e) {
    // Phones and installed apps often block popups: go through a redirect instead
    if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/operation-not-supported-in-this-environment') {
      await F.signInWithRedirect(auth, provider);
      return;
    }
    throw e;
  }
}

export async function signOut() {
  await load();
  await F.signOut(auth);
}

// A message for the player, or '' when they simply closed the Google window
export function message(e) {
  switch (e?.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return '';
    case 'auth/unauthorized-domain':
      return `This address (${location.hostname}) is not allowed to sign in yet. In Firebase, add it under Authentication, Settings, Authorized domains.`;
    case 'auth/operation-not-allowed':
      return 'Google sign-in is turned off for this project. In Firebase, turn it on under Authentication, Sign-in method.';
    case 'auth/network-request-failed':
    case 'load-failed':
      return "Couldn't reach Google. Check your internet connection and try again.";
    default:
      return "Sign-in didn't work. Please try again.";
  }
}

// Firestore wrapped to look like the claude.ai database, so store.js can use either.
// Each player's data lives under users/<their id>, and firestore.rules keeps it private.
export function remoteFor(uid) {
  const db = {
    doc: path => ({
      get: async () => {
        const snap = await F.getDoc(F.doc(fs, path));
        return { exists: snap.exists(), data: () => snap.data(), metadata: { fromCache: false } };
      },
      set: data => F.setDoc(F.doc(fs, path), data),
    }),
    collection: path => ({
      get: async () => ({ docs: (await F.getDocs(F.collection(fs, path))).docs.map(d => ({ data: () => d.data() })) }),
    }),
  };
  return { db, profile: `users/${uid}/save/profile`, days: `users/${uid}/days`, label: 'Google account' };
}
