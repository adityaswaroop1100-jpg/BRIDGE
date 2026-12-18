/**
 * Shared client-side completion tracker for My Learning (CoursePathwayPage)
 * and Mistake Profile (KnowledgeDnaPage) unit progress visualizations.
 *
 * Persists per studentId in localStorage and broadcasts a custom window event
 * so both pages stay in sync immediately without requiring a refresh.
 */

export interface LearningProgressState {
  /** Map of skill code (e.g. "U1.1") -> ISO timestamp when marked completed */
  completedSkills: Record<string, string>
  /** Map of unit id (as string, e.g. "1") -> ISO timestamp when entire unit was marked completed */
  completedUnits: Record<string, string>
}

const STORAGE_PREFIX = 'bridge_learning_progress_v1:'
export const LEARNING_PROGRESS_EVENT = 'bridge:learning-progress-updated'

function storageKey(studentId: string): string {
  return `${STORAGE_PREFIX}${studentId || 'guest'}`
}

export function loadLearningProgress(studentId: string): LearningProgressState {
  try {
    const raw = window.localStorage.getItem(storageKey(studentId))
    if (!raw) return { completedSkills: {}, completedUnits: {} }
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>
    return {
      completedSkills:
        parsed.completedSkills && typeof parsed.completedSkills === 'object'
          ? parsed.completedSkills
          : {},
      completedUnits:
        parsed.completedUnits && typeof parsed.completedUnits === 'object'
          ? parsed.completedUnits
          : {},
    }
  } catch {
    return { completedSkills: {}, completedUnits: {} }
  }
}

export function saveLearningProgress(studentId: string, state: LearningProgressState): void {
  try {
    window.localStorage.setItem(storageKey(studentId), JSON.stringify(state))
    window.dispatchEvent(
      new CustomEvent(LEARNING_PROGRESS_EVENT, { detail: { studentId, state } }),
    )
  } catch {
    // ignore storage quota errors
  }
}

export function toggleSkillCompleted(
  studentId: string,
  skillCode: string,
  unitId?: number,
  unitSkillCodes?: string[],
): LearningProgressState {
  const prev = loadLearningProgress(studentId)
  const completedSkills = { ...prev.completedSkills }
  const completedUnits = { ...prev.completedUnits }

  if (completedSkills[skillCode]) {
    delete completedSkills[skillCode]
    if (unitId !== undefined) {
      delete completedUnits[String(unitId)]
    }
  } else {
    const now = new Date().toISOString()
    completedSkills[skillCode] = now
    if (unitId !== undefined && unitSkillCodes && unitSkillCodes.length > 0) {
      const allDone = unitSkillCodes.every((c) => Boolean(completedSkills[c]))
      if (allDone) {
        completedUnits[String(unitId)] = now
      }
    }
  }

  const next: LearningProgressState = { completedSkills, completedUnits }
  saveLearningProgress(studentId, next)
  return next
}

export function setUnitCompleted(
  studentId: string,
  unitId: number,
  unitSkillCodes: string[],
  completed: boolean,
): LearningProgressState {
  const prev = loadLearningProgress(studentId)
  const completedSkills = { ...prev.completedSkills }
  const completedUnits = { ...prev.completedUnits }
  const now = new Date().toISOString()

  if (completed) {
    completedUnits[String(unitId)] = now
    for (const code of unitSkillCodes) {
      if (!completedSkills[code]) {
        completedSkills[code] = now
      }
    }
  } else {
    delete completedUnits[String(unitId)]
    for (const code of unitSkillCodes) {
      delete completedSkills[code]
    }
  }

  const next: LearningProgressState = { completedSkills, completedUnits }
  saveLearningProgress(studentId, next)
  return next
}
