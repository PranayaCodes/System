// The Firebase web app this website signs in to and saves in.
// Setup steps: docs/firebase-setup.md.
// These values are not secret: every visitor's browser gets them. Your data is
// protected by firestore.rules, and only addresses listed in Firebase under
// Authentication, Settings, Authorized domains can use the sign-in.
// Set it to null to run without accounts. Inside claude.ai it is never used.
// Google Analytics is left out on purpose: the app does not track anyone.
export const firebaseConfig = {
  apiKey: 'AIzaSyBcNj38AfByJkocWqF9clSIlVtaoezrmdg',
  authDomain: 'system-589e7.firebaseapp.com',
  projectId: 'system-589e7',
  storageBucket: 'system-589e7.firebasestorage.app',
  messagingSenderId: '431392993359',
  appId: '1:431392993359:web:a8bc969a2a90135fbf7a3a',
};
