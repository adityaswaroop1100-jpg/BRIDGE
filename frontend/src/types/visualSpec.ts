export interface VisualAnchor {
  x: number
  y: number
}

export interface VisualParameter {
  id: string
  label_en: string
  label_hi: string
  unit: string
  min_value: number
  max_value: number
  step: number
  default_value: number
}

export interface VisualPart {
  id: string
  label_en: string
  label_hi: string
  description_en: string
  description_hi: string
  anchor: VisualAnchor
}

export interface VisualStep {
  id: string
  order: number
  title_en: string
  title_hi: string
  narration_en: string
  narration_hi: string
  highlight_part_ids: string[]
}

export interface VisualCheck {
  id: string
  prompt_en: string
  prompt_hi: string
  expected_answer: string
  tolerance: number
  unit: string
  hint_en: string
  hint_hi: string
}

export interface VisualMisconception {
  id: string
  statement_en: string
  statement_hi: string
  model_key: string
  source: string
  reviewer: string
}

export interface VisualSpec {
  id: string
  type: 'computed' | 'curated'
  chapter_code: string
  title_en: string
  title_hi: string
  short_desc_en: string
  short_desc_hi: string
  long_desc_en: string
  long_desc_hi: string
  parameters: VisualParameter[]
  parts: VisualPart[]
  steps: VisualStep[]
  checks: VisualCheck[]
  misconceptions: VisualMisconception[]
  source: string
  licence: string
  status: 'draft' | 'reviewed' | 'live'
  reviewed_by: string | null
  has_unit_tests: boolean
}
