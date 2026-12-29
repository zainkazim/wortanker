import { LocalStore } from './localStore.ts'
import type { ProgressStore } from './store.ts'

export interface Account { uid: string; label: string }
export interface AuthGateway {
  /** Finishes a redirect sign-in or restores the last one. */
  restore(): Promise<Account | null>
  signIn(): Promise<void>
  signOut(): Promise<void>
  deleteAccount(): Promise<void>
}
export interface Backend {
  kind: 'local' | 'firebase'
  auth: AuthGateway
  openStore(account: Account): Promise<ProgressStore>
}

export async function createBackend(): Promise<Backend> {
  if (import.meta.env.VITE_BACKEND === 'firebase') return (await import('./firebaseBackend.ts')).createFirebaseBackend()
  const account = { uid: 'local', label: 'This device' }
  return {
    kind: 'local',
    auth: { restore: async () => account, signIn: async () => {}, signOut: async () => {}, deleteAccount: async () => {} },
    openStore: () => LocalStore.open(),
  }
}
