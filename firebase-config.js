// ─────────────────────────────────────────────────────────────
//  CAMERATCOM — Firebase connection
//  This branch (gh-pages) is the public demo: apiKey is left empty on purpose, so the store runs on
//  its sample products. The real store's settings are on the main branch.
//  Paste your Firebase web app config here
//  (Firebase console → Project settings → Your apps → Web app → SDK setup and configuration → Config).
//  While apiKey is empty the store runs in DEMO mode with sample products saved in the browser only.
//  These values identify the project; they are not secret. Access is protected by firestore.rules.
// ─────────────────────────────────────────────────────────────
export const firebaseConfig = {
  apiKey: "",
  authDomain: "cameratcom.firebaseapp.com",
  projectId: "cameratcom",
  storageBucket: "cameratcom.firebasestorage.app",
  messagingSenderId: "330586657406",
  appId: "1:330586657406:web:60cb57c168fdadbffd7e2f",
};

// Show the "Continue with Google" button (enable Google in Firebase → Authentication → Sign-in method).
export const enableGoogleSignIn = true;

// Local testing with the Firebase Emulator Suite only. Keep false on the live site.
export const useEmulators = false;
