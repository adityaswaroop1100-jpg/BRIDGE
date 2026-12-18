import { useState } from 'react'
import type { Language } from '../api/client'
import { BridgeButton, GlassCard } from '../components/ui/Primitives'

type SubjectFilter = 'all' | 'math_std' | 'math_basic' | 'science'

interface PyqPaper {
  id: string
  year: string
  subjectKey: Exclude<SubjectFilter, 'all'>
  subjectEn: string
  subjectHi: string
  code: string
  setLabel: string
  sizeLabel: string
  pdfUrl: string
  sourceUrl: string
}

const CBSE_PYQ_PAPERS: PyqPaper[] = [
  {
    id: '2026-math-std',
    year: '2026',
    subjectKey: 'math_std',
    subjectEn: 'Mathematics (Standard)',
    subjectHi: 'गणित (मानक / Standard)',
    code: '041',
    setLabel: 'Set 1 (30-1-1P)',
    sizeLabel: '2.8 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2026_mathematics_standard.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2026/X/Mathematics_Standard.zip',
  },
  {
    id: '2026-science',
    year: '2026',
    subjectKey: 'science',
    subjectEn: 'Science',
    subjectHi: 'विज्ञान (Science)',
    code: '086',
    setLabel: 'Set 1 (31-1-1)',
    sizeLabel: '4.6 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2026_science.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2026/X/Science.zip',
  },
  {
    id: '2025-math-std',
    year: '2025',
    subjectKey: 'math_std',
    subjectEn: 'Mathematics (Standard)',
    subjectHi: 'गणित (मानक / Standard)',
    code: '041',
    setLabel: 'Set 1 (30-1-1)',
    sizeLabel: '1.9 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2025_mathematics_standard.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2025/X/041_Mathematics_Standard.zip',
  },
  {
    id: '2025-math-basic',
    year: '2025',
    subjectKey: 'math_basic',
    subjectEn: 'Mathematics (Basic)',
    subjectHi: 'गणित (बेसिक / Basic)',
    code: '241',
    setLabel: 'Set 1 (430-1-1)',
    sizeLabel: '2.1 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2025_mathematics_basic.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2025/X/241_Mathematics_Basic.zip',
  },
  {
    id: '2025-science',
    year: '2025',
    subjectKey: 'science',
    subjectEn: 'Science',
    subjectHi: 'विज्ञान (Science)',
    code: '086',
    setLabel: 'Set 1 (31-1-1)',
    sizeLabel: '750 KB',
    pdfUrl: '/pyq/cbse/cbse_class10_2025_science.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2025/X/086_Science.zip',
  },
  {
    id: '2024-math-std',
    year: '2024',
    subjectKey: 'math_std',
    subjectEn: 'Mathematics (Standard)',
    subjectHi: 'गणित (मानक / Standard)',
    code: '041',
    setLabel: 'Set 1 (30-1-1)',
    sizeLabel: '4.5 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2024_mathematics_standard.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2024/X/MATHEMATICS_STANDARD.zip',
  },
  {
    id: '2024-math-basic',
    year: '2024',
    subjectKey: 'math_basic',
    subjectEn: 'Mathematics (Basic)',
    subjectHi: 'गणित (बेसिक / Basic)',
    code: '241',
    setLabel: 'Set 1 (430-1-1)',
    sizeLabel: '4.8 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2024_mathematics_basic.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2024/X/MATHEMATICS_BASIC.zip',
  },
  {
    id: '2024-science',
    year: '2024',
    subjectKey: 'science',
    subjectEn: 'Science',
    subjectHi: 'विज्ञान (Science)',
    code: '086',
    setLabel: 'Set 1 (31-1-1)',
    sizeLabel: '3.4 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2024_science.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2024/X/SCIENCE.zip',
  },
  {
    id: '2023-math-std',
    year: '2023',
    subjectKey: 'math_std',
    subjectEn: 'Mathematics (Standard)',
    subjectHi: 'गणित (मानक / Standard)',
    code: '041',
    setLabel: 'Set 1 (30-1-1)',
    sizeLabel: '4.0 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2023_mathematics_standard.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2023/X/MATHEMATICS_STANDARD.zip',
  },
  {
    id: '2023-math-basic',
    year: '2023',
    subjectKey: 'math_basic',
    subjectEn: 'Mathematics (Basic)',
    subjectHi: 'गणित (बेसिक / Basic)',
    code: '241',
    setLabel: 'Set 1 (430-1-1)',
    sizeLabel: '4.8 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2023_mathematics_basic.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2023/X/MATHEMATICS_BASIC.zip',
  },
  {
    id: '2023-science',
    year: '2023',
    subjectKey: 'science',
    subjectEn: 'Science',
    subjectHi: 'विज्ञान (Science)',
    code: '086',
    setLabel: 'Set 1 (31-1-1)',
    sizeLabel: '6.9 MB',
    pdfUrl: '/pyq/cbse/cbse_class10_2023_science.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2023/X/SCIENCE.zip',
  },
  {
    id: '2022-math-std',
    year: '2022',
    subjectKey: 'math_std',
    subjectEn: 'Mathematics (Standard)',
    subjectHi: 'गणित (मानक / Standard)',
    code: '041',
    setLabel: 'Term 2 Set 1 (30-1-1)',
    sizeLabel: '794 KB',
    pdfUrl: '/pyq/cbse/cbse_class10_2022_mathematics_standard.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2022/X/Math_S.zip',
  },
  {
    id: '2022-math-basic',
    year: '2022',
    subjectKey: 'math_basic',
    subjectEn: 'Mathematics (Basic)',
    subjectHi: 'गणित (बेसिक / Basic)',
    code: '241',
    setLabel: 'Term 2 Set 1 (430-1-1)',
    sizeLabel: '902 KB',
    pdfUrl: '/pyq/cbse/cbse_class10_2022_mathematics_basic.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2022/X/Math_B.zip',
  },
  {
    id: '2022-science-comptt',
    year: '2022',
    subjectKey: 'science',
    subjectEn: 'Science (Compartment)',
    subjectHi: 'विज्ञान (कंपार्टमेंट)',
    code: '086',
    setLabel: 'Set 1 (31-6-1)',
    sizeLabel: '894 KB',
    pdfUrl: '/pyq/cbse/cbse_class10_2022_science_comptt.pdf',
    sourceUrl: 'https://www.cbse.gov.in/cbsenew/question-paper/2022-COMPTT/X/SCIENCE.zip',
  },
]

const YEARS = ['ALL', '2026', '2025', '2024', '2023', '2022']

export function PreviousPapersPage({
  lang,
  onAnnounce,
}: {
  lang: Language
  onAnnounce: (msg: string) => void
}) {
  const isHi = lang === 'hi'
  const [subject, setSubject] = useState<SubjectFilter>('all')
  const [year, setYear] = useState<string>('ALL')
  const [previewPaper, setPreviewPaper] = useState<PyqPaper | null>(null)

  const filtered = CBSE_PYQ_PAPERS.filter((p) => {
    if (subject !== 'all' && p.subjectKey !== subject) return false
    if (year !== 'ALL' && p.year !== year) return false
    return true
  })

  return (
    <div className="space-y-5 min-w-0">
      {/* Header & Filters */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-amber-text)]">
              {isHi ? 'आधिकारिक CBSE बोर्ड संग्रह • cbse.gov.in' : 'Official CBSE Board Archive • cbse.gov.in'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {isHi
                ? 'कक्षा 10 पिछले 5 वर्षों के प्रश्न-पत्र (गणित व विज्ञान)'
                : 'Class 10 Previous Year Papers (2022–2026)'}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {isHi
                ? 'सीधे CBSE पोर्टल से डाउनलोड किए गए आधिकारिक प्रश्न-पत्र — ऑनलाइन पढ़ें या PDF सहेजें।'
                : 'Official CBSE Class X Mathematics (Standard & Basic) and Science question papers — preview inline or download PDF.'}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold border border-[var(--border-accent)] bg-[var(--surface-accent)] text-[var(--accent-violet-text)]">
            {filtered.length} {isHi ? 'प्रश्न-पत्र' : 'Papers'}
          </span>
        </div>

        {/* Subject & Year Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={isHi ? 'विषय फ़िल्टर' : 'Subject filter'}>
            {(
              [
                { id: 'all', label: isHi ? 'सभी विषय' : 'All Subjects' },
                { id: 'math_std', label: isHi ? 'गणित (Standard)' : 'Math Standard' },
                { id: 'math_basic', label: isHi ? 'गणित (Basic)' : 'Math Basic' },
                { id: 'science', label: isHi ? 'विज्ञान (Science)' : 'Science' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSubject(opt.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  subject === opt.id
                    ? 'bg-[#1B4332] text-[#A7E86B] border-[#A7E86B]/60'
                    : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={isHi ? 'वर्ष फ़िल्टर' : 'Year filter'}>
            {YEARS.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                className={`min-h-[38px] px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  year === y
                    ? 'bg-[#A7E86B] text-[#0D2016] border-[#A7E86B] font-bold'
                    : 'border-[var(--border-glass)] bg-[var(--surface-input)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                }`}
              >
                {y === 'ALL' ? (isHi ? 'सभी वर्ष' : 'All Years') : y}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Inline PDF Previewer */}
      {previewPaper && (
        <GlassCard className="p-4 sm:p-5 space-y-3" aria-label="PDF Preview">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[var(--accent-amber-text)]">
                CBSE {previewPaper.year} • Code {previewPaper.code} • {previewPaper.setLabel}
              </p>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {isHi ? previewPaper.subjectHi : previewPaper.subjectEn}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={previewPaper.pdfUrl}
                download
                className="min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold bg-gradient-to-b from-[#A7E86B] to-[#87D14E] text-[#0D2016] inline-flex items-center"
              >
                {isHi ? 'PDF डाउनलोड करें' : 'Download PDF'}
              </a>
              <a
                href={previewPaper.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] inline-flex items-center"
              >
                {isHi ? 'नए टैब में खोलें' : 'Open in New Tab'}
              </a>
              <BridgeButton variant="secondary" onClick={() => setPreviewPaper(null)} className="min-h-[38px] px-3.5 py-1 text-xs">
                {isHi ? 'बंद करें' : 'Close'}
              </BridgeButton>
            </div>
          </div>
          <div className="rounded-xl overflow-hidden border border-[var(--border-glass)] bg-white">
            <iframe
              src={previewPaper.pdfUrl}
              title={`CBSE ${previewPaper.year} ${previewPaper.subjectEn}`}
              className="w-full h-[540px]"
            />
          </div>
        </GlassCard>
      )}

      {/* Papers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((paper) => (
          <article
            key={paper.id}
            className="bridge-glass bridge-3d-card p-5 rounded-[20px] flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#1B4332] text-[#A7E86B]">
                  {paper.year}
                </span>
                <span className="font-mono font-semibold text-[var(--text-muted)]">
                  Code {paper.code} • {paper.sizeLabel}
                </span>
              </div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {isHi ? paper.subjectHi : paper.subjectEn}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {paper.setLabel} • {isHi ? 'आधिकारिक CBSE प्रश्न-पत्र PDF' : 'Official CBSE Board Question Paper'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <BridgeButton
                type="button"
                onClick={() => {
                  setPreviewPaper(paper)
                  onAnnounce(`${paper.year} ${paper.subjectEn}`)
                }}
                className="flex-1 min-h-[40px] px-3 py-1.5 text-xs"
              >
                {isHi ? 'PDF देखें' : 'Preview PDF'}
              </BridgeButton>
              <a
                href={paper.pdfUrl}
                download
                className="min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[var(--border-glass)] bg-[var(--surface-pill)] text-[var(--text-primary)] hover:border-[var(--border-accent)] inline-flex items-center justify-center transition"
              >
                {isHi ? 'डाउनलोड' : 'Download'}
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
