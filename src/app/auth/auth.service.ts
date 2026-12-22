import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  connectAuthEmulator,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { environment } from '@environment';

const app = getApps().length ? getApp() : initializeApp(environment);
const auth = getAuth(app);
if (import.meta.env.MODE === 'emulator' && !auth.emulatorConfig)
  connectAuthEmulator(auth, environment.authEmulatorUrl);
const persistence = setPersistence(auth, browserLocalPersistence);
const ready = persistence.then(() => auth.authStateReady());

export const authService = {
  observe(callback: (uid: string | null) => void) {
    let unsubscribe: (() => void) | undefined;
    let active = true;
    void ready
      .then(() => {
        if (active) unsubscribe = onAuthStateChanged(auth, (user) => callback(user?.uid ?? null));
      })
      .catch(() => {
        if (active) callback(null);
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  },
  async login(email: string, password: string) {
    await ready;
    await signInWithEmailAndPassword(auth, email, password);
  },
  async logout() {
    await signOut(auth);
    sessionStorage.clear();
  },
  async token() {
    await ready;
    if (!auth.currentUser) throw new Error('Sign in required');
    return auth.currentUser.getIdToken();
  },
};
