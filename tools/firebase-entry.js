// Only the Firebase pieces The System uses
export { initializeApp } from 'firebase/app';
export { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, browserLocalPersistence, setPersistence } from 'firebase/auth';
export { getFirestore, doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore/lite';
