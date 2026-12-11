import { api } from '../api/client'

export interface QueuedRetestAnswer {
  client_event_id: string
  bug_record_id: string
  question_id: string
  answer: string
  answered_at: string
}

const STORAGE_KEY = 'bridge_offline_retest_queue_v1'

export function getOfflineRetestQueue(): QueuedRetestAnswer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function enqueueOfflineRetest(
  item: Omit<QueuedRetestAnswer, 'client_event_id' | 'answered_at'>,
): QueuedRetestAnswer {
  const entry: QueuedRetestAnswer = {
    ...item,
    client_event_id: `retest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    answered_at: new Date().toISOString(),
  }
  const existing = getOfflineRetestQueue()
  existing.push(entry)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))
  return entry
}

export async function flushOfflineRetestQueue(): Promise<{ synced: number; remaining: number }> {
  const queue = getOfflineRetestQueue()
  if (queue.length === 0) return { synced: 0, remaining: 0 }

  const remaining: QueuedRetestAnswer[] = []
  let synced = 0
  for (const item of queue) {
    try {
      await api.answerRetest(
        item.bug_record_id,
        item.question_id,
        item.answer,
        item.client_event_id,
        item.answered_at,
      )
      synced += 1
    } catch {
      remaining.push(item)
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining))
  return { synced, remaining: remaining.length }
}
