import { initializeApp } from 'firebase/app'
import { deleteUser, getAuth, getRedirectResult, GoogleAuthProvider, signInWithRedirect, signOut } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import type { Backend } from './backend.ts'
import { FirestoreStore } from './firestoreStore.ts'

export function createFirebaseBackend(): Backend {
  const env = import.meta.env
  if (!env.VITE_FIREBASE_API_KEY || !env.VITE_FIREBASE_PROJECT_ID || !env.VITE_FIREBASE_AUTH_DOMAIN) {
    throw new Error('Firebase settings are missing. See docs/deploy.md.')
  }
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID,
  })
  const auth = getAuth(app)
  const db = getFirestore(app) // memory cache only: the outbox is the one offline queue
  return {
    kind: 'firebase',
    auth: {
      async restore() {
        await getRedirectResult(auth) // same-tab redirect; throws if sign-in failed
        await auth.authStateReady()
        const u = auth.currentUser
        return u ? { uid: u.uid, label: u.email ?? 'Signed in' } : null
      },
      async signIn() { await signInWithRedirect(auth, new GoogleAuthProvider()) },
      async signOut() { await signOut(auth) },
      async deleteAccount() { if (auth.currentUser) await deleteUser(auth.currentUser) },
    },
    openStore: async (account) => new FirestoreStore(db, account.uid),
  }
}
