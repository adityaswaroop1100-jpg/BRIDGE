import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
)

let firebaseApp: FirebaseApp | null = null
let firebaseAuth: Auth | null = null
let firestoreDb: Firestore | null = null

if (isFirebaseConfigured) {
  firebaseApp = initializeApp(firebaseConfig)
  firebaseAuth = getAuth(firebaseApp)
  firestoreDb = getFirestore(firebaseApp)
}

export { firebaseApp, firebaseAuth, firestoreDb }

const googleProvider = new GoogleAuthProvider()

export async function signInWithGoogle(): Promise<User> {
  if (!firebaseAuth) {
    throw new Error('Firebase Web SDK is not configured in environment variables.')
  }
  const result = await signInWithPopup(firebaseAuth, googleProvider)
  return result.user
}

export async function signOutFirebase(): Promise<void> {
  if (!firebaseAuth) return
  await signOut(firebaseAuth)
}

export function subscribeFirebaseAuth(cb: (user: User | null) => void): () => void {
  if (!firebaseAuth) {
    cb(null)
    return () => {}
  }
  return onAuthStateChanged(firebaseAuth, cb)
}
