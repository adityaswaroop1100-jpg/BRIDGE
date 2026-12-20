import type { VisualSpec } from '../types/visualSpec'

export type Language = 'hi' | 'en'
export type Mode = 'universal' | 'voice'
export type Topic = 'brackets_and_signs' | 'quadratics' | 'all'

export interface BugInfo {
  id: string
  number: number
  name_en: string
  name_hi: string
  prerequisite_en: string
  prerequisite_hi: string
  example: string
  example_wrong: string
  lesson_id: string
}

export interface Student {
  id: string
  name: string
  language: Language
  mode: Mode
  is_demo: boolean
  attempt_count?: number
}

export interface Question {
  id: string
  topic: Topic
  text: string
  text_hi: string
  correct_answer: string
  solution_steps: string[]
  spoken_prompt: string
}

export interface ParsedLine {
  latex: string
  raw?: string
  confidence: number
  spoken: string
  is_math?: boolean
}

export interface ParseResponse {
  input_type: string
  source: string
  lines: ParsedLine[]
  question_id?: string | null
}

export interface HandwritingPreset {
  id: string
  question_id: string
  label_en: string
  label_hi: string
  lines: { latex: string; confidence: number }[]
}

export interface ConfirmResponse {
  attempt_id: string
  student_id: string
  question_id: string
  steps: string[]
  spoken_steps: string[]
  final_answer: string
  is_correct: boolean
  broken_step_index: number | null
  matching_bug_ids: string[]
  parse_error: string | null
}

export interface VerifiedProof {
  bug_id: string
  name_en: string
  name_hi: string
  prerequisite_en: string
  prerequisite_hi: string
  lesson_id: string
  hits: number
  applicable_count: number
  score: number
  evidence_attempt_ids: string[]
  matching_steps: {
    attempt_id: string
    question_id: string
    broken_step_index: number
    prev_line: string
    broken_line: string
  }[]
  proof_sentence_en: string
  proof_sentence_hi: string
}

export interface TwinQuestion {
  id: string
  expr: string
  prompt_en: string
  prompt_hi: string
  spoken_expr: string
  correct_answer: string
  bug_a_id: string
  bug_a_answer: string
  bug_b_id: string
  bug_b_answer: string
  choices: string[]
}

export interface DiagnoseResponse {
  student_id: string
  verdict_engine: string
  verified: VerifiedProof[]
  needs_twins: boolean
  twin_pair: [string, string] | null
  twin_questions: TwinQuestion[]
  unmatched_attempts: {
    attempt_id: string
    question_id: string
    broken_step_index: number
    prev_line: string
    broken_line: string
    suggestion_en: string
    suggestion_hi: string
  }[]
  step_diagnoses: {
    attempt_id: string
    question_id: string
    steps: string[]
    broken_step_index: number | null
    prev_line: string | null
    broken_line: string | null
    matching_bug_ids: string[]
  }[]
}

export type SyllabusSubjectFilter = 'all' | 'Mathematics' | 'Science' | 'Physics' | 'Chemistry' | 'Biology'

export interface ChapterImportantQuestion {
  id: string
  marks: string
  question: string
  hint: string
  solution: string
}

export interface ChapterStudyNotes {
  core_concept: string
  formulas_laws: string[]
  worked_example: string
  common_mistakes: string[]
}

export interface SyllabusChapter {
  id: string
  no: number
  unit: string
  title_en: string
  title_hi: string
  topics: string[]
  youtube_url: string
  practice_bug?: string
  notes: ChapterStudyNotes
  important_questions: ChapterImportantQuestion[]
}

export interface MostAskedQuestion {
  id: string
  chapter: string
  marks: string
  frequency: string
  question_en: string
  question_hi: string
  hint_en: string
  solution: string
}

export interface SyllabusSection {
  board: 'CBSE' | 'ICSE'
  grade: '8' | '9' | '10'
  subject: 'Mathematics' | 'Science' | 'Physics' | 'Chemistry' | 'Biology'
  subtitle_en: string
  subtitle_hi: string
  playlist_url: string
  playlist_title: string
  chapters: SyllabusChapter[]
  most_asked_questions: MostAskedQuestion[]
}

export interface StudyMaterialItem {
  id: string
  grade: '8' | '9' | '10'
  chapter_en: string
  chapter_hi: string
  title_en: string
  title_hi: string
  fun_hook_en: string
  fun_hook_hi: string
  key_rule_en: string
  key_rule_hi: string
  bug_id: string
  youtube_id: string
  youtube_url: string
  video_title: string
  video_channel: string
  quiz: {
    question_en: string
    question_hi: string
    options: string[]
    answer: string
    explanation_en: string
    explanation_hi: string
  }
}

export interface LessonResponse {
  bug_id: string
  lesson_id: string
  lang: Language
  title: string
  prerequisite: string
  body: string
  example: string
  spoken_text: string
}

export interface CatchResponse {
  bug_id: string
  prompt: string
  prompt_en: string
  prompt_hi: string
  lines: string[]
  spoken_lines: string[]
  bug_line_index: number
}

export interface CatchAnswerResponse {
  correct: boolean
  expected_line_index: number
  explanation_en: string
  explanation_hi: string
  bug_status: string
  retest_due: string | null
}

export interface DnaCard {
  id: string
  bug_id: string
  name_en: string
  name_hi: string
  prerequisite_en: string
  prerequisite_hi: string
  status: 'active' | 'repaired' | 'relapsed' | 'unverified' | 'repaired_pending_retest' | 'retest_due'
  raw_status: string
  hits: number
  applicable_count: number
  evidence_attempt_ids: string[]
  marks_at_stake: number
  past_papers: { paper: string; question_ref: string; marks: number }[]
  retest_due: string | null
  repaired_at: string | null
  is_retest_due: boolean
  due_retest: {
    bug_record_id: string
    bug_id: string
    question_id: string
    text: string
    text_hi: string
    spoken_prompt: string
  } | null
  retest_history?: { id: string; passed: boolean; answered_at: string }[]
}

export interface DnaResponse {
  student: { id: string; name: string; language: Language; mode: Mode }
  summary: {
    total: number
    active: number
    pending_retest: number
    repaired: number
    relapsed: number
    total_marks_at_stake: number
    spoken_summary_en: string
    spoken_summary_hi: string
  }
  cards: DnaCard[]
  due_retests: DnaCard['due_retest'][]
  all_rules?: {
    bug_id: string
    number: number
    name_en: string
    name_hi: string
    prerequisite_en: string
    prerequisite_hi: string
    marks_at_stake: number
    status: string
  }[]
}

export interface TeacherHeatmapResponse {
  total_students: number
  unverified_candidates: number
  bugs: {
    bug_id: string
    number: number
    name_en: string
    name_hi: string
    active: number
    repaired: number
    relapsed: number
    total_records: number
    needs_attention_count: number
    affected_pct: number
    marks_at_stake: number
  }[]
  evidence?: {
    library_rules: number
    benchmark_total: number
    benchmark_matched: number
    benchmark_accuracy_pct: number
    class_active: number
    class_repaired: number
    class_relapsed: number
    total_past_paper_marks: number
  }
}

export interface DatabaseOverviewResponse {
  engine: string
  database_url: string
  counts: {
    students: number
    questions: number
    attempts: number
    bug_records: number
    retest_results: number
    past_paper_links: number
  }
  tables: {
    students: Student[]
    questions: { id: string; topic: string; text: string; text_hi: string | null; correct_answer: string }[]
    attempts: {
      id: string
      student_id: string
      question_id: string
      input_type: string
      steps: string[]
      final_answer: string
      is_correct: boolean
      created_at: string | null
    }[]
    bug_records: {
      id: string
      student_id: string
      bug_id: string
      status: string
      hits: number
      applicable_count: number
      retest_due: string | null
    }[]
    retest_results: {
      id: string
      bug_record_id: string
      question_id: string
      passed: boolean
      answered_at: string | null
    }[]
    past_paper_links: {
      id: string
      bug_id: string
      paper: string
      question_ref: string
      marks: number
    }[]
  }
}

const AUTH_TOKEN_KEY = 'bridge_access_token'

export function getAuthToken(): string {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

export function setAuthToken(token: string): void {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token)
    else localStorage.removeItem(AUTH_TOKEN_KEY)
  } catch {
    // ignore storage errors
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = getAuthToken()
  const headers = new Headers(options?.headers)
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  const res = await fetch(url, { ...options, headers, credentials: 'include' })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(errText || `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const api = {
  health: () => request<{ status: string; demo_mode?: boolean; environment?: string }>('/api/health'),
  getStudents: (includeClass = false) =>
    request<{ students: Student[] }>(`/api/students${includeClass ? '?include_class=true' : ''}`),
  updateStudent: (id: string, data: Partial<{ language: Language; mode: Mode }>) =>
    request<Student>(`/api/students/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  getQuestions: (topic: Topic, lang: Language) =>
    request<{ questions: Question[] }>(
      `/api/questions?topic=${topic}&limit=${topic === 'all' ? 20 : 5}&lang=${lang}`,
    ),
  getBugs: () => request<{ bugs: BugInfo[] }>('/api/bugs'),
  getPresets: () => request<{ presets: HandwritingPreset[] }>('/api/attempts/presets'),
  parseText: (text: string, lang: Language, input_type: 'typed' | 'voice' = 'typed') =>
    request<ParseResponse>('/api/attempts/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        input_type === 'voice'
          ? { dictated_text: text, lang, input_type: 'voice' }
          : { text, lang, input_type: 'typed' },
      ),
    }),
  parsePreset: (preset_id: string, lang: Language) =>
    request<ParseResponse>('/api/attempts/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preset_id, lang }),
    }),
  parseImage: (file: File, lang: Language) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('lang', lang)
    return request<ParseResponse>('/api/attempts/parse', { method: 'POST', body: fd })
  },
  confirmAttempt: (payload: {
    student_id: string
    question_id: string
    input_type: string
    steps: string[]
  }) =>
    request<ConfirmResponse>('/api/attempts/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  diagnose: (student_id: string) =>
    request<DiagnoseResponse>(`/api/diagnose/${student_id}`, { method: 'POST' }),
  answerTwins: (payload: {
    student_id: string
    bug_a_id: string
    bug_b_id: string
    items: {
      expr: string
      correct_answer: string
      bug_a_answer: string
      bug_b_answer: string
      student_answer: string
    }[]
  }) =>
    request<{
      bug_a_id: string
      bug_b_id: string
      hits_a: number
      hits_b: number
      correct_count: number
      winning_bug_id: string | null
    }>('/api/twins/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getLesson: (bug_id: string, lang: Language) =>
    request<LessonResponse>(`/api/lesson/${bug_id}?lang=${lang}`),
  getCatch: (bug_id: string, lang: Language) =>
    request<CatchResponse>(`/api/catch/${bug_id}?lang=${lang}`),
  answerCatch: (payload: { student_id: string; bug_id: string; selected_line_index: number }) =>
    request<CatchAnswerResponse>('/api/catch/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getDna: (student_id: string) => request<DnaResponse>(`/api/students/${student_id}/dna`),
  answerRetest: (
    bug_record_id: string,
    question_id: string,
    answer: string,
    client_event_id?: string,
    answered_at?: string,
  ) =>
    request<{ passed: boolean; status: string; correct_answer: string; deduplicated?: boolean }>(
      `/api/retest/${bug_record_id}/answer`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_id, answer, client_event_id, answered_at }),
      },
    ),
  reportFeedback: (payload: {
    attempt_id?: string
    bug_id?: string
    report_type: 'wrong_diagnosis' | 'bad_translation' | 'access_problem' | 'bug' | 'other'
    note: string
  }) =>
    request<{ id: string; status: string }>('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  createSupportTicket: (payload: {
    contact_name: string
    category: 'wrong_diagnosis' | 'bad_translation' | 'access_problem' | 'bug' | 'other'
    message: string
  }) =>
    request<{ id: string; priority: string; status: string }>('/api/support/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getPrivacyNotices: (lang: Language) =>
    request<{
      review_badge: string
      notice_version: string
      privacy_title: string
      privacy_body: string
      terms_title: string
      terms_body: string
      rights_title: string
      rights_body: string
      grievance_email: string
    }>(`/api/privacy/notices?lang=${lang}`),
  getTeacherGuide: (lang: Language) =>
    request<{ title: string; checklist: string[]; parent_explanation: string }>(
      `/api/classes/guide/onboarding?lang=${lang}`,
    ),
  getOpsCosts: () =>
    request<{
      gemini_model: string
      ai_enabled: boolean
      daily_spend_cap_usd: number
      today_spend_usd: number
      estimated_monthly_usd: number
      cost_per_diagnosis_usd: number
      cost_per_active_student_usd: number
      live_calls: number
      cached_calls: number
      circuit_breaker: { state: string; consecutive_failures: number }
    }>('/api/ops/costs'),
  joinClassWithPin: (payload: {
    class_code: string
    nickname: string
    pin: string
    language: Language
    mode: Mode
    given_by: 'guardian' | 'school' | 'self'
    guardian_name: string
  }) =>
    request<{ user: Student; access_token: string }>('/api/auth/join-class', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  loginPin: (class_code: string, nickname: string, pin: string) =>
    request<{ user: Student; access_token: string }>('/api/auth/login-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ class_code, nickname, pin }),
    }),
  exportUserData: (userId: string, token: string) =>
    request<Record<string, unknown>>(`/api/privacy/export/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  deleteUserData: (userId: string, token: string) =>
    request<{ status: string; user_id: string }>(`/api/privacy/delete/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),
  getContentSources: () =>
    request<{
      sources: { id: string; item_type: string; item_id: string; source_name: string; licence_status: string; credit_text: string }[]
      pending_count: number
    }>('/api/content-sources'),
  getGuardianStudents: (token: string) =>
    request<{
      children: {
        id: string
        name: string
        relationship: string
        active_bugs: number
        repaired_bugs: number
        relapsed_bugs: number
      }[]
    }>('/api/guardian/students', { headers: { Authorization: `Bearer ${token}` } }),
  loginTeacher: (email: string, password: string) =>
    request<{ user: Student & { role?: string; email?: string }; access_token: string }>('/api/auth/login-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),
  registerTeacher: (payload: { name: string; email: string; password: string; language: Language }) =>
    request<{ user: Student & { role?: string; email?: string }; access_token: string }>('/api/auth/register-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  logoutAuth: () => request<{ status: string }>('/api/auth/logout', { method: 'POST' }),
  getClassPreview: (classCode: string) =>
    request<{
      id: string
      name: string
      grade: string
      class_code: string
      student_count: number
      students: { id: string; name: string; language: Language; mode: Mode }[]
    }>(`/api/auth/classes/${encodeURIComponent(classCode)}/preview`),
  createClass: (name: string, grade: string, token: string) =>
    request<{ id: string; name: string; class_code: string; grade: string }>('/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, grade }),
    }),
  listClasses: (token: string) =>
    request<{ classes: { id: string; name: string; class_code: string; grade: string; student_count: number }[] }>(
      '/api/classes',
      { headers: { Authorization: `Bearer ${token}` } },
    ),
  getClassRoster: (classId: string, token: string) =>
    request<{
      class: { id: string; name: string; class_code: string; grade: string }
      students: { id: string; name: string; language: Language; mode: Mode; is_demo: boolean }[]
    }>(`/api/classes/${encodeURIComponent(classId)}/roster`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  resetStudentPin: (classId: string, studentId: string, newPin: string, token: string) =>
    request<{ status: string; student_id: string }>(
      `/api/classes/${encodeURIComponent(classId)}/students/${encodeURIComponent(studentId)}/reset-pin`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ new_pin: newPin }),
      },
    ),
  toSpoken: (expr: string, lang: Language) =>
    request<{ expr: string; lang: Language; spoken: string }>('/api/attempts/spoken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expr, lang }),
    }),
  getStudyMaterials: (grade: 'all' | '8' | '9' | '10' = 'all') =>
    request<{ materials: StudyMaterialItem[]; total: number; grades: string[] }>(
      `/api/study-materials?grade=${grade}`,
    ),
  getSyllabus: (params?: { board?: 'all' | 'CBSE' | 'ICSE'; grade?: 'all' | '8' | '9' | '10'; subject?: SyllabusSubjectFilter }) => {
    const q = new URLSearchParams()
    if (params?.board) q.set('board', params.board)
    if (params?.grade) q.set('grade', params.grade)
    if (params?.subject) q.set('subject', params.subject)
    return request<{ sections: SyllabusSection[]; total_sections: number }>(`/api/syllabus?${q.toString()}`)
  },
  skipDays: (student_id: string, days = 3) =>
    request<{ shifted_days: number }>('/api/dev/skip-days', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_id, days }),
    }),
  resetDemo: () => request<{ status: string }>('/api/dev/reset', { method: 'POST' }),
  getHeatmap: () => request<TeacherHeatmapResponse>('/api/teacher/heatmap'),
  getDbOverview: () => request<DatabaseOverviewResponse>('/api/db/overview'),
  createStudent: (payload: { name: string; language: Language; mode: Mode }) =>
    request<Student>('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  syncFirebaseStudent: (payload: {
    uid: string
    email: string | null
    display_name: string | null
    language: Language
    mode: Mode
  }) =>
    request<Student>('/api/students/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  createQuestion: (payload: {
    topic: 'brackets_and_signs' | 'quadratics'
    text: string
    text_hi?: string
    correct_answer: string
    solution_steps: string[]
  }) =>
    request<{ id: string }>('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  checkHomework: (payload: { student_id?: string; steps_text: string; lang: Language; save?: boolean }) =>
    request<{
      is_valid: boolean
      broken_step_index: number | null
      expected_answer: string
      expanded_form: string
      factored_form: string
      line_checks: {
        line_no: number
        raw: string
        normalized: string
        status: 'start' | 'valid' | 'broken' | 'unparsed'
        spoken: string
      }[]
      matched_bugs: {
        bug_id: string
        name_en: string
        name_hi: string
        prerequisite_en: string
        prerequisite_hi: string
        lesson_id: string
      }[]
      correct_steps?: {
        label: string
        expr: string
        note: string
      }[]
      similar_problem?: {
        prompt: string
        starter: string
        expected: string
        hint: string
      }
      feedback_en: string
      feedback_hi: string
    }>('/api/check-homework', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  generateRuleDrill: (payload: { student_id?: string; bug_a_id: string; bug_b_id?: string; count?: number; lang: Language }) =>
    request<{
      bug_a: { id: string; name_en: string; name_hi: string; prerequisite_en: string }
      bug_b: { id: string; name_en: string; name_hi: string; prerequisite_en: string }
      questions: TwinQuestion[]
    }>('/api/practice/rule-drill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  submitRuleDrill: (payload: {
    student_id?: string
    bug_a_id: string
    bug_b_id: string
    items: { expr: string; correct_answer: string; bug_a_answer: string; bug_b_answer: string; student_answer: string }[]
  }) =>
    request<{
      winning_bug_id: string | null
      hits_a: number
      hits_b: number
      correct_count: number
      total: number
      mastery_updated: boolean
      item_feedback: {
        expr: string
        chosen: string
        correct_answer: string
        is_correct: boolean
        hit_bug_id: string | null
        hit_bug_name_en: string | null
        hit_bug_name_hi: string | null
        tip_en: string | null
      }[]
    }>('/api/practice/submit-drill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getStudentSummary: (studentId: string) =>
    request<{
      student_id: string
      total_attempts: number
      correct_attempts: number
      accuracy_pct: number
      recent_attempts: {
        id: string
        question_id: string
        question_text: string
        is_correct: boolean
        broken_step_index: number | null
        final_answer: string | null
        created_at: string | null
      }[]
      enrolled_classes: {
        class_id: string
        class_code: string
        name: string
        grade: string
      }[]
    }>(`/api/students/${studentId}/summary`),
  joinClassByCode: (studentId: string, class_code: string) =>
    request<{ status: string; class_id: string; class_code: string; name: string; grade: string }>(
      `/api/students/${studentId}/join-class`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ class_code }),
      },
    ),
  getClassHeatmap: (classId: string, token?: string) =>
    request<{
      class: {
        id: string
        name: string
        class_code: string
        total_students: number
        total_attempts?: number
        accuracy_pct?: number
      }
      bugs: {
        bug_id: string
        number: number
        name_en: string
        name_hi: string
        active: number
        repaired: number
        relapsed: number
        marks_at_stake: number
        students_affected: { student_id: string; name: string; status: string }[]
      }[]
    }>(`/api/classes/${encodeURIComponent(classId)}/heatmap`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }),

  // Section 28: Auth magic link + self-study student registration
  registerStudentSelf: (payload: {
    nickname: string
    pin: string
    language?: Language
    mode?: Mode
    given_by?: 'guardian' | 'school' | 'self'
    guardian_name?: string
  }) =>
    request<{ user: Student & { role: string }; access_token: string }>('/api/auth/register-student-self', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  requestMagicLink: (email: string) =>
    request<{ status: string; message: string; dev_magic_token?: string }>('/api/auth/magic-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }),

  verifyMagicLink: (token: string) =>
    request<{ user: { id: string; role: string; name: string; email?: string }; access_token: string }>(
      '/api/auth/magic-verify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      },
    ),

  adminLoginStep1: (email: string, password: string) =>
    request<{ challenge_id: string; message: string; dev_code?: string }>('/api/auth/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  adminLoginStep2: (challenge_id: string, code: string) =>
    request<{ user: { id: string; role: string; name: string; email?: string }; access_token: string }>(
      '/api/auth/admin-verify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challenge_id, code }),
      },
    ),

  // M2: Daily 10-minute session, Hint Ladder, Auto-Fix & Twin Redo
  getDailySession: (studentId: string) =>
    request<{
      session: {
        id: string
        title: string
        status: string
        session_date: string
        completed_count: number
        total_count: number
      }
      items: {
        id: string
        item_type: string
        bug_id: string | null
        concept_id: string | null
        prompt: string
        prompt_en: string
        prompt_hi: string
        expr: string
        spoken_expr: string
        hints_used: number
        max_hints: number
        is_correct: boolean | null
        fix_opened: boolean
        redo_completed: boolean
        student_answer: string | null
      }[]
    }>(`/api/sessions/daily?student_id=${encodeURIComponent(studentId)}`),

  requestItemHint: (sessionId: string, itemId: string) =>
    request<{ item_id: string; hint_step: number; hint_text: string; worked_unlocked: boolean }>(
      `/api/sessions/${encodeURIComponent(sessionId)}/items/${encodeURIComponent(itemId)}/hint`,
      { method: 'POST' },
    ),

  answerSessionItem: (sessionId: string, itemId: string, stepsText: string) =>
    request<{
      is_correct: boolean
      broken_step_index?: number | null
      correct_answer: string
      matched_bug?: { bug_id: string; name: string; proof_sentence: string } | null
      auto_fix?: { title: string; body: string; example: string; review_badge: string } | null
      redo_question?: { prompt: string; expr: string; expected_answer: string } | null
      honest_no_match?: boolean
      message?: string
    }>(`/api/sessions/${encodeURIComponent(sessionId)}/items/${encodeURIComponent(itemId)}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ steps_text: stepsText }),
    }),

  completeItemRedo: (sessionId: string, itemId: string, redoExpr: string, bugId: string, studentAnswer: string) =>
    request<{ passed: boolean; expected_answer: string; scheduled_retest_days: number | null; due_at?: string }>(
      `/api/sessions/${encodeURIComponent(sessionId)}/items/${encodeURIComponent(itemId)}/redo?redo_expr=${encodeURIComponent(redoExpr)}&bug_id=${encodeURIComponent(bugId)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_answer: studentAnswer }),
      },
    ),

  // M4: Concept Graph & Saved Preferences
  getConcepts: () =>
    request<{
      acyclic: boolean
      concepts: {
        id: string
        grade: number
        topic: string
        title_en: string
        title_hi: string
        prerequisites: string[]
        bug_ids: string[]
        mini_check: { expr: string; expected: string }[]
      }[]
    }>('/api/concepts'),

  getStudentPreferences: (studentId: string) =>
    request<{
      student_id: string
      language: Language
      dyslexia_font: boolean
      line_spacing: 'normal' | 'relaxed' | 'wide'
      line_length: 'standard' | 'narrow'
      high_contrast: boolean
      reading_level: 'standard' | 'simple'
      voice_speed: number
      streaks_opt_in: boolean
    }>(`/api/students/${encodeURIComponent(studentId)}/preferences`),

  updateStudentPreferences: (
    studentId: string,
    payload: Partial<{
      language: Language
      dyslexia_font: boolean
      line_spacing: 'normal' | 'relaxed' | 'wide'
      line_length: 'standard' | 'narrow'
      high_contrast: boolean
      reading_level: 'standard' | 'simple'
      voice_speed: number
      streaks_opt_in: boolean
    }>,
  ) =>
    request<{ status: string; student_id: string }>(`/api/students/${encodeURIComponent(studentId)}/preferences`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  // M5: Teacher Actions, Attention + 5-min Reteach, Printable Worksheets
  assignClassPractice: (classId: string, bugIds: string[], title?: string) =>
    request<{ assigned_students: number; sessions_created: number; title: string }>(
      `/api/classes/${encodeURIComponent(classId)}/assign`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bug_ids: bugIds, title: title || 'Teacher Assigned Set' }),
      },
    ),

  getClassAttention: (classId: string) =>
    request<{
      class_id: string
      students_needing_attention: { student_id: string; name: string; active_or_relapsed_bugs: number; top_bug_id: string }[]
      reteach_plan: { bug_id: string; title_en: string; students_affected: number; five_min_plan: string }[]
    }>(`/api/classes/${encodeURIComponent(classId)}/attention`),

  createWorksheet: (
    classId: string,
    payload: { title: string; bug_ids: string[]; language?: Language; large_print?: boolean },
  ) =>
    request<{ id: string; title: string; item_count: number; pdf_url: string }>(
      `/api/classes/${encodeURIComponent(classId)}/worksheets`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    ),

  // M6: Content CMS
  listCmsItems: () =>
    request<{
      bugs: { id: string; number: number; name_en: string; status: string; reviewed_by: string | null }[]
      lessons: {
        id: string
        bug_id: string
        language: Language
        title: string
        status: string
        review_badge: string
        reviewed_by: string | null
        licence_status: string
      }[]
      templates_count: number
    }>('/api/cms/items'),

  publishCmsItem: (payload: {
    item_type: 'bug' | 'lesson'
    item_id: string
    target_status: 'draft' | 'reviewed' | 'live'
    reviewer_name: string
    notes?: string
  }) =>
    request<{ status: string; item_id: string; reviewed_by: string }>('/api/cms/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  // M7: Guardian Summary & Reminders
  getGuardianSummary: (studentId: string) =>
    request<{
      student_id: string
      summary_en: string
      summary_hi: string
      unsubscribe_url: string
      stats: { repaired_bugs: number; active_bugs: number; sessions_this_week: number }
    }>(`/api/guardian/summary/${encodeURIComponent(studentId)}`),

  subscribeReminders: (payload: {
    student_id: string
    channel: 'email' | 'webpush' | 'sms' | 'whatsapp'
    quiet_start_hour?: number
    quiet_end_hour?: number
    max_per_week?: number
  }) =>
    request<{ id: string; opt_out_url: string }>('/api/reminders/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  // M9: Research Usage
  getResearchUsage: () =>
    request<{ usage: { metric_date: string; metric_key: string; cohort_id: string | null; count: number }[] }>(
      '/api/research/usage',
    ),

  // Course Pathway (Units 0-8, 49 skills + 4 mastery sets, 31 bugs)
  getCoursePathway: (params: { student_id?: string; lang: Language; show_foundations?: boolean }) => {
    const qs = new URLSearchParams({ lang: params.lang })
    if (params.student_id) qs.set('student_id', params.student_id)
    if (params.show_foundations) qs.set('show_foundations', 'true')
    return request<CoursePathwayResponse>(`/api/course/pathway?${qs.toString()}`)
  },
  getCourseSkill: (code: string, lang: Language) =>
    request<CourseSkillDetail>(`/api/course/skills/${encodeURIComponent(code)}?lang=${lang}`),
  checkCourseSkill: (code: string, payload: { student_id?: string; problem_idx: number; steps_text: string }) =>
    request<CourseCheckResponse>(`/api/course/skills/${encodeURIComponent(code)}/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  runCoursePlacement: (payload: { student_id?: string; answers: Record<string, string> }) =>
    request<CoursePlacementResponse>('/api/course/placement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getCourseBugs: () => request<{ total: number; bugs: CourseBugItem[] }>('/api/course/bugs'),

  // Visual Science Lab (CBSE Class 10, 086)
  listScienceVisuals: (includeDrafts = true) =>
    request<{ count: number; visuals: VisualSpec[] }>(
      `/api/science-lab/visuals${includeDrafts ? '?include_drafts=true' : ''}`,
    ),
  explainScienceVisual: (visualId: string, question: string, lang: Language) =>
    request<{ in_diagram: boolean; answer: string; matched_part_ids: string[] }>(
      `/api/science-lab/visuals/${encodeURIComponent(visualId)}/explain`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, lang }),
      },
    ),

  // Grounded Neuro-Symbolic AI Tutor (Gemini 2.5 Flash + deterministic offline fallback)
  explainWithAi: (payload: {
    mode: 'science_visual' | 'algebra_step'
    question: string
    lang: Language
    context: Record<string, unknown>
  }) =>
    request<{
      answer: string
      engine: 'gemini-2.5-flash' | 'grounded-offline-engine'
      grounded_in: string
      guardrail_note: string
    }>('/api/ai/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  // Feynman Teach-Back Studio (Student explains concept in own words EN/HI/Hinglish)
  evaluateTeachBack: (payload: {
    topic_id: string
    topic_title: string
    concept_prompt: string
    rubric_points: string[]
    student_explanation: string
    lang: Language
  }) =>
    request<{
      score: number
      verdict: 'mastered' | 'almost' | 'keep_going'
      nailed: string
      missing_link: string
      pro_summary: string
      engine: string
    }>('/api/ai/teach-back', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
}

export interface CourseOutcomeItem {
  id: string
  title: string
  description: string
  units: number[]
}

export interface CourseSkillSummary {
  code: string
  unit_id: number
  title: string
  title_en: string
  title_hi: string
  can_do: string
  prerequisites: string[]
  bug_codes: string[]
  verify_syllabus: boolean
  is_mastery_set: boolean
  status: 'not_started' | 'in_progress' | 'mastered'
}

export interface CourseUnitItem {
  id: number
  code: string
  title: string
  title_en: string
  title_hi: string
  summary: string
  hidden_until_needed: boolean
  skills: CourseSkillSummary[]
}

export interface CourseTermItem {
  en: string
  hi: string
  symbol: string
  note_en: string
  note_hi: string
}

export interface CoursePlacementItem {
  id: string
  skill: string
  prompt_en: string
  prompt_hi: string
  expr: string
  expected: string
}

export interface CoursePathwayResponse {
  core_skills_count: number
  mastery_sets_count: number
  total_bugs_count: number
  unit_0_unlocked: boolean
  mastered_count: number
  outcomes: CourseOutcomeItem[]
  units: CourseUnitItem[]
  term_bridge: Record<string, CourseTermItem>
  syllabus_mapping: { unit_id: number; board: string; classes: string; topic: string; verify: boolean }[]
  placement_items: CoursePlacementItem[]
}

export interface CourseSkillDetail {
  code: string
  unit_id: number
  title: string
  title_en: string
  title_hi: string
  can_do: string
  prerequisites: string[]
  bug_codes: string[]
  verify_syllabus: boolean
  is_mastery_set: boolean
  lesson_en: string
  lesson_hi: string
  term_bridge: CourseTermItem[]
  worked_example: { prompt: string; steps: string[]; note_en: string; note_hi: string }
  faded_example: {
    prompt: string
    given_steps: string[]
    blank_prompt_en: string
    blank_prompt_hi: string
    answer: string
  }
  problems: {
    id: string
    prompt: string
    prompt_en: string
    prompt_hi: string
    expr: string
    hints: string[]
    spoken_en: string
    spoken_hi: string
  }[]
}

export interface CourseBugItem {
  code: string
  id: string
  name_en: string
  name_hi: string
  prerequisite_skill: string
  lesson_en: string
  lesson_hi: string
  example: string
  example_wrong: string
}

export interface CourseCheckResponse {
  skill_code: string
  problem_id: string
  is_correct: boolean
  expected_answer: string
  matched_bugs: {
    code: string
    id: string
    name_en: string
    name_hi: string
    prerequisite_skill?: string
    lesson_en: string
    lesson_hi: string
  }[]
  prerequisite_route: string | null
  unlock_unit_0: boolean
}

export interface CoursePlacementResponse {
  unlock_unit_0: boolean
  failing_prerequisites: string[]
  recommended_skill: string
  results: { id: string; skill: string; correct: boolean }[]
  score: number
  total: number
}
