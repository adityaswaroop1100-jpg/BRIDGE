import type { User } from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore'
import type { Language, Mode } from '../api/client'
import { firestoreDb } from './config'

export interface FirestoreAttemptRecord {
  id: string
  question_id: string
  input_type: 'photo' | 'typed' | 'voice'
  steps: string[]
  final_answer: string
  is_correct: boolean
  broken_step_index: number | null
  matching_bug_ids: string[]
  created_at: string
}

export interface FirestoreBugRecord {
  id: string
  bug_id: string
  status: 'active' | 'repaired' | 'relapsed' | 'unverified'
  hits: number
  applicable_count: number
  evidence_attempt_ids: string[]
  retest_due: string | null
  repaired_at: string | null
  found_at: string
}

export interface FirestoreRetestRecord {
  id: string
  bug_record_id: string
  question_id: string
  passed: boolean
  answered_at: string
}

export interface FirestoreWorkspaceSnapshot {
  attempts: FirestoreAttemptRecord[]
  bug_records: FirestoreBugRecord[]
  retest_results: FirestoreRetestRecord[]
}

export async function syncUserProfileToFirestore(
  user: User,
  language: Language,
  mode: Mode,
): Promise<void> {
  if (!firestoreDb) return
  await setDoc(
    doc(firestoreDb, 'users', user.uid),
    {
      uid: user.uid,
      email: user.email ?? null,
      displayName: (user.displayName || user.email || 'Learner').slice(0, 100),
      language,
      mode,
      updatedAt: new Date().toISOString(),
    },
    { merge: true },
  )
}

export async function saveAttemptToFirestore(
  user: User,
  attemptId: string,
  payload: Omit<FirestoreAttemptRecord, 'id'>,
): Promise<void> {
  if (!firestoreDb) return
  await setDoc(doc(firestoreDb, 'users', user.uid, 'attempts', attemptId), {
    question_id: payload.question_id,
    input_type: payload.input_type,
    steps: payload.steps.slice(0, 30),
    final_answer: payload.final_answer.slice(0, 200),
    is_correct: payload.is_correct,
    broken_step_index: payload.broken_step_index,
    matching_bug_ids: payload.matching_bug_ids.slice(0, 15),
    created_at: payload.created_at,
  })
}

export async function saveBugRecordToFirestore(
  user: User,
  record: Omit<FirestoreBugRecord, 'id'>,
): Promise<void> {
  if (!firestoreDb) return
  const ref = doc(firestoreDb, 'users', user.uid, 'bug_records', record.bug_id)
  const existing = await getDoc(ref)
  const existingFoundAt = existing.exists() ? (existing.data().found_at as string | undefined) : undefined

  await setDoc(ref, {
    bug_id: record.bug_id,
    status: record.status,
    hits: Math.max(0, record.hits),
    applicable_count: Math.max(0, record.applicable_count),
    evidence_attempt_ids: record.evidence_attempt_ids.slice(0, 100),
    retest_due: record.retest_due,
    repaired_at: record.repaired_at,
    found_at: existingFoundAt ?? record.found_at,
  })
}

export async function saveRetestToFirestore(
  user: User,
  resultId: string,
  payload: Omit<FirestoreRetestRecord, 'id'>,
): Promise<void> {
  if (!firestoreDb) return
  await setDoc(doc(firestoreDb, 'users', user.uid, 'retest_results', resultId), {
    bug_record_id: payload.bug_record_id,
    question_id: payload.question_id,
    passed: payload.passed,
    answered_at: payload.answered_at,
  })
}

export async function fetchUserFirestoreSnapshot(
  user: User,
): Promise<FirestoreWorkspaceSnapshot> {
  if (!firestoreDb) {
    return { attempts: [], bug_records: [], retest_results: [] }
  }
  const [attemptsSnap, bugsSnap, retestsSnap] = await Promise.all([
    getDocs(
      query(
        collection(firestoreDb, 'users', user.uid, 'attempts'),
        orderBy('created_at', 'desc'),
        limit(30),
      ),
    ),
    getDocs(collection(firestoreDb, 'users', user.uid, 'bug_records')),
    getDocs(
      query(
        collection(firestoreDb, 'users', user.uid, 'retest_results'),
        orderBy('answered_at', 'desc'),
        limit(30),
      ),
    ),
  ])

  return {
    attempts: attemptsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FirestoreAttemptRecord, 'id'>),
    })),
    bug_records: bugsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FirestoreBugRecord, 'id'>),
    })),
    retest_results: retestsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<FirestoreRetestRecord, 'id'>),
    })),
  }
}
