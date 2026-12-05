// ─────────────────────────────────────────────────────────────
//  CAMERATCOM — Firebase connection
//  Paste your Firebase web app config here
//  (Firebase console → Project settings → Your apps → Web app → SDK setup and configuration → Config).
//  While apiKey is empty the store runs in DEMO mode with sample products saved in the browser only.
// ─────────────────────────────────────────────────────────────
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

// Show the "Continue with Google" button (enable Google in Firebase → Authentication → Sign-in method).
export const enableGoogleSignIn = true;

// Local testing with the Firebase Emulator Suite only. Keep false on the live site.
export const useEmulators = false;
