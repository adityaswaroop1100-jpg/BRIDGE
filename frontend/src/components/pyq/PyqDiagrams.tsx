import type { ImportantBoardQuestion } from '../../data/pyqImportantQuestions'

export function PyqDiagram({ id }: { id: ImportantBoardQuestion['diagramId'] }) {
  switch (id) {
    case 'math_right_triangle':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Right triangle ABC with altitude AD perpendicular to BC">
          <polygon points="40,170 320,170 130,36" fill="rgba(167,232,107,0.10)" stroke="#A7E86B" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="130" y1="36" x2="130" y2="170" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="5 4" />
          <rect x="130" y="156" width="14" height="14" fill="none" stroke="#FBBF24" strokeWidth="2" />
          <text x="130" y="24" textAnchor="middle" fill="#FAF8F2" fontSize="14" fontWeight="800">A (∠BAC = 90°)</text>
          <text x="26" y="176" fill="#FAF8F2" fontSize="14" fontWeight="800">B</text>
          <text x="328" y="176" fill="#FAF8F2" fontSize="14" fontWeight="800">C</text>
          <text x="130" y="190" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="800">D</text>
          <text x="85" y="162" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="700">BD</text>
          <text x="225" y="162" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="700">DC</text>
          <text x="150" y="110" fill="#FBBF24" fontSize="12" fontWeight="700">AD</text>
        </svg>
      )

    case 'math_circle_tangent':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Circle with centre O, tangent PA, and hypotenuse OP">
          <circle cx="115" cy="110" r="68" fill="rgba(167,232,107,0.08)" stroke="#A7E86B" strokeWidth="2.5" />
          <circle cx="115" cy="110" r="4" fill="#FAF8F2" />
          <circle cx="315" cy="110" r="4" fill="#FBBF24" />
          <line x1="115" y1="110" x2="148" y2="50" stroke="#93C5FD" strokeWidth="2.5" />
          <line x1="148" y1="50" x2="315" y2="110" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="115" y1="110" x2="315" y2="110" stroke="#FAF8F2" strokeWidth="2" strokeDasharray="5 4" />
          <text x="98" y="115" fill="#FAF8F2" fontSize="14" fontWeight="800">O</text>
          <text x="148" y="38" textAnchor="middle" fill="#93C5FD" fontSize="14" fontWeight="800">A (90°)</text>
          <text x="325" y="115" fill="#FBBF24" fontSize="14" fontWeight="800">P</text>
          <text x="118" y="78" fill="#93C5FD" fontSize="12" fontWeight="700">r = 24 m</text>
          <text x="236" y="72" fill="#FBBF24" fontSize="12" fontWeight="700">PA = 10 m</text>
          <text x="215" y="128" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="700">OP = 26 m</text>
        </svg>
      )

    case 'math_lighthouse':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Lighthouse CE with 60 degree and 45 degree angles of elevation">
          <line x1="35" y1="180" x2="325" y2="180" stroke="#94A3B8" strokeWidth="2" />
          <line x1="280" y1="180" x2="280" y2="28" stroke="#A7E86B" strokeWidth="4" />
          <line x1="65" y1="180" x2="65" y2="108" stroke="#93C5FD" strokeWidth="3" />
          <line x1="65" y1="108" x2="280" y2="108" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="65" y1="180" x2="280" y2="28" stroke="#FBBF24" strokeWidth="2" />
          <line x1="65" y1="108" x2="280" y2="28" stroke="#38BDF8" strokeWidth="2" />
          <text x="52" y="194" fill="#FAF8F2" fontSize="13" fontWeight="800">A</text>
          <text x="50" y="108" fill="#93C5FD" fontSize="13" fontWeight="800">B</text>
          <text x="288" y="32" fill="#A7E86B" fontSize="13" fontWeight="800">C</text>
          <text x="288" y="112" fill="#93C5FD" fontSize="13" fontWeight="800">D</text>
          <text x="288" y="186" fill="#FAF8F2" fontSize="13" fontWeight="800">E</text>
          <text x="98" y="172" fill="#FBBF24" fontSize="12" fontWeight="800">60°</text>
          <text x="108" y="102" fill="#38BDF8" fontSize="12" fontWeight="800">45°</text>
          <text x="38" y="148" fill="#93C5FD" fontSize="11" fontWeight="700">40m</text>
          <text x="172" y="196" textAnchor="middle" fill="#CBD5E1" fontSize="12" fontWeight="700">x</text>
        </svg>
      )

    case 'math_quadratic_train':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Speed-time diagram and quadratic root x = 40 km/h">
          <rect x="24" y="24" width="312" height="58" rx="12" fill="rgba(167,232,107,0.10)" stroke="#A7E86B" strokeWidth="2" />
          <text x="180" y="48" textAnchor="middle" fill="#FAF8F2" fontSize="13" fontWeight="800">Distance = 480 km</text>
          <text x="180" y="68" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="700">480/(x − 8) − 480/x = 3</text>
          <line x1="40" y1="158" x2="320" y2="158" stroke="#94A3B8" strokeWidth="2" />
          <line x1="165" y1="98" x2="165" y2="188" stroke="#94A3B8" strokeWidth="2" />
          <path d="M 80 120 Q 175 215 280 112" fill="none" stroke="#FBBF24" strokeWidth="3" />
          <circle cx="102" cy="158" r="5" fill="#FB7185" />
          <circle cx="246" cy="158" r="6" fill="#A7E86B" />
          <text x="102" y="146" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="800">−32 (reject)</text>
          <text x="246" y="144" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">x = 40 km/h</text>
        </svg>
      )

    case 'math_cylinder_dome':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Cylinder surmounted by hemispherical dome">
          <path d="M 110 96 A 70 64 0 0 1 250 96" fill="rgba(167,232,107,0.14)" stroke="#A7E86B" strokeWidth="2.5" />
          <rect x="110" y="96" width="140" height="88" fill="rgba(147,197,253,0.10)" stroke="#93C5FD" strokeWidth="2.5" />
          <ellipse cx="180" cy="96" rx="70" ry="12" fill="none" stroke="#A7E86B" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="180" y1="96" x2="250" y2="96" stroke="#FBBF24" strokeWidth="2" />
          <text x="215" y="88" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">r = 7 m</text>
          <text x="268" y="142" fill="#93C5FD" fontSize="12" fontWeight="800">h = 2r = 14 m</text>
          <text x="180" y="198" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="700">V = πr²h + (2/3)πr³</text>
        </svg>
      )

    case 'sci_lens_power':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Concave lens diverging parallel light rays from virtual focus">
          <line x1="20" y1="105" x2="340" y2="105" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
          <path d="M 172 30 Q 190 105 172 180 L 198 180 Q 180 105 198 30 Z" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="30" y1="62" x2="185" y2="62" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="185" y1="62" x2="310" y2="34" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="95" y1="105" x2="185" y2="62" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="30" y1="148" x2="185" y2="148" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="185" y1="148" x2="310" y2="176" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="95" y1="105" x2="185" y2="148" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="95" cy="105" r="4.5" fill="#A7E86B" />
          <text x="95" y="126" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">F (f = −40 cm)</text>
          <text x="185" y="20" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="800">Concave Lens (P = −2.5 D)</text>
        </svg>
      )

    case 'sci_glass_slab':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Refraction through a rectangular glass slab">
          <rect x="75" y="58" width="210" height="90" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="145" y1="22" x2="145" y2="100" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="205" y1="108" x2="205" y2="188" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="90" y1="18" x2="145" y2="58" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="145" y1="58" x2="205" y2="148" stroke="#A7E86B" strokeWidth="2.5" />
          <line x1="205" y1="148" x2="265" y2="192" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="145" y1="58" x2="295" y2="168" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="128" y="42" fill="#FBBF24" fontSize="12" fontWeight="800">i</text>
          <text x="155" y="88" fill="#A7E86B" fontSize="12" fontWeight="800">r</text>
          <text x="218" y="176" fill="#FBBF24" fontSize="12" fontWeight="800">e = i</text>
          <text x="180" y="110" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="700">Glass Slab</text>
          <text x="285" y="145" fill="#93C5FD" fontSize="11" fontWeight="700">Lateral shift d</text>
        </svg>
      )

    case 'sci_resistivity_parallel':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Cylindrical conductor and 3 equal resistors in parallel">
          <ellipse cx="65" cy="56" rx="14" ry="24" fill="rgba(167,232,107,0.22)" stroke="#A7E86B" strokeWidth="2" />
          <line x1="65" y1="32" x2="260" y2="32" stroke="#A7E86B" strokeWidth="2" />
          <line x1="65" y1="80" x2="260" y2="80" stroke="#A7E86B" strokeWidth="2" />
          <ellipse cx="260" cy="56" rx="14" ry="24" fill="rgba(167,232,107,0.12)" stroke="#A7E86B" strokeWidth="2" />
          <text x="162" y="22" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="800">Length l, Area A → R = ρ(l/A)</text>
          {/* 3 Parallel R/3 branches */}
          <line x1="55" y1="145" x2="105" y2="145" stroke="#93C5FD" strokeWidth="2" />
          <line x1="255" y1="145" x2="305" y2="145" stroke="#93C5FD" strokeWidth="2" />
          <line x1="105" y1="114" x2="105" y2="176" stroke="#93C5FD" strokeWidth="2" />
          <line x1="255" y1="114" x2="255" y2="176" stroke="#93C5FD" strokeWidth="2" />
          {[114, 145, 176].map((y) => (
            <g key={y}>
              <line x1="105" y1={y} x2="255" y2={y} stroke="#93C5FD" strokeWidth="2" />
              <rect x="148" y={y - 10} width="64" height="20" rx="5" fill="#1B4332" stroke="#A7E86B" strokeWidth="1.8" />
              <text x="180" y={y + 4} textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="800">R / 3</text>
            </g>
          ))}
          <text x="180" y="202" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">Parallel Equivalent: Req = R / 9</text>
        </svg>
      )

    case 'sci_chlor_alkali':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Chlor-alkali electrolytic cell">
          <rect x="55" y="45" width="250" height="125" rx="14" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" strokeWidth="2.5" />
          <rect x="100" y="28" width="22" height="108" rx="4" fill="#FBBF24" />
          <rect x="238" y="28" width="22" height="108" rx="4" fill="#93C5FD" />
          <text x="111" y="20" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">Anode (+): Cl₂ ↑</text>
          <text x="249" y="20" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="800">Cathode (−): H₂ ↑</text>
          <text x="180" y="108" textAnchor="middle" fill="#FAF8F2" fontSize="13" fontWeight="800">Brine (NaCl + H₂O)</text>
          <text x="180" y="152" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">NaOH (aq) + Cl₂(g) + H₂(g)</text>
          <text x="180" y="194" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="700">2NaHCO₃ —(Δ)→ Na₂CO₃ + H₂O + CO₂</text>
        </svg>
      )

    case 'sci_flower_parts':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Flower structure showing Anther A, Stigma B, and Ovary C">
          <path d="M 180 190 V 145" stroke="#4ADE80" strokeWidth="5" strokeLinecap="round" />
          {/* Petals */}
          <path d="M 160 140 Q 95 75 140 42 Q 165 75 170 135" fill="rgba(251,113,133,0.28)" stroke="#FB7185" strokeWidth="2" />
          <path d="M 200 140 Q 265 75 220 42 Q 195 75 190 135" fill="rgba(251,113,133,0.28)" stroke="#FB7185" strokeWidth="2" />
          {/* Pistil: Stigma B, Style, Ovary C */}
          <ellipse cx="180" cy="135" rx="22" ry="26" fill="rgba(167,232,107,0.25)" stroke="#A7E86B" strokeWidth="2.5" />
          <circle cx="180" cy="136" r="7" fill="#FAF8F2" />
          <line x1="180" y1="62" x2="180" y2="109" stroke="#A7E86B" strokeWidth="4" />
          <ellipse cx="180" cy="56" rx="14" ry="7" fill="#A7E86B" />
          {/* Stamen: Filament + Anther A */}
          <path d="M 162 140 Q 130 98 125 68" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
          <ellipse cx="123" cy="64" rx="10" ry="6" fill="#FBBF24" />
          <text x="82" y="68" fill="#FBBF24" fontSize="12" fontWeight="800">A: Anther</text>
          <text x="180" y="34" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">B: Stigma</text>
          <text x="235" y="142" fill="#A7E86B" fontSize="12" fontWeight="800">C: Ovary</text>
        </svg>
      )
  }
}
