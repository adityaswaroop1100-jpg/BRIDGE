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

    case 'math_irrational_proof':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Proof by contradiction flow for 3 + 2 root 5">
          <rect x="26" y="20" width="308" height="44" rx="10" fill="rgba(167,232,107,0.12)" stroke="#A7E86B" strokeWidth="2" />
          <text x="180" y="40" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="800">Assume 3 + 2√5 = a / b  (a, b coprime, b ≠ 0)</text>
          <text x="180" y="56" textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="700">Rational assumption</text>
          <line x1="180" y1="64" x2="180" y2="84" stroke="#FBBF24" strokeWidth="2" />
          <rect x="46" y="84" width="268" height="46" rx="10" fill="rgba(147,197,253,0.12)" stroke="#93C5FD" strokeWidth="2" />
          <text x="180" y="105" textAnchor="middle" fill="#93C5FD" fontSize="13" fontWeight="800">√5 = (a − 3b) / (2b)</text>
          <text x="180" y="122" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="600">RHS is Rational (integers / non-zero integer)</text>
          <line x1="180" y1="130" x2="180" y2="150" stroke="#FB7185" strokeWidth="2" />
          <rect x="30" y="150" width="300" height="44" rx="10" fill="rgba(251,113,133,0.16)" stroke="#FB7185" strokeWidth="2" />
          <text x="180" y="170" textAnchor="middle" fill="#FB7185" fontSize="12" fontWeight="800">Contradiction! √5 is given Irrational</text>
          <text x="180" y="186" textAnchor="middle" fill="#FAF8F2" fontSize="11" fontWeight="700">∴ 3 + 2√5 is Irrational</text>
        </svg>
      )

    case 'math_linear_intersect':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Intersecting lines 3x - y = 3 and 4x - y = 8 at (5, 12)">
          <line x1="45" y1="175" x2="325" y2="175" stroke="#94A3B8" strokeWidth="1.8" />
          <line x1="75" y1="22" x2="75" y2="192" stroke="#94A3B8" strokeWidth="1.8" />
          <line x1="60" y1="168" x2="290" y2="38" stroke="#93C5FD" strokeWidth="2.5" />
          <line x1="105" y1="185" x2="255" y2="25" stroke="#FBBF24" strokeWidth="2.5" />
          <circle cx="204" cy="86" r="6.5" fill="#A7E86B" stroke="#08150F" strokeWidth="2" />
          <line x1="204" y1="86" x2="204" y2="175" stroke="#A7E86B" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="75" y1="86" x2="204" y2="86" stroke="#A7E86B" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="204" y="192" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">x = 5</text>
          <text x="52" y="90" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">y = 12</text>
          <text x="220" y="76" fill="#A7E86B" fontSize="12" fontWeight="800">P(5, 12) → 5/12</text>
          <text x="260" y="34" fill="#FBBF24" fontSize="11" fontWeight="700">4x − y = 8</text>
          <text x="115" y="128" fill="#93C5FD" fontSize="11" fontWeight="700">3x − y = 3</text>
        </svg>
      )

    case 'math_ap_bars':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Arithmetic progression bar chart showing 1, 3, 5, 7 with sum n squared">
          <line x1="40" y1="165" x2="320" y2="165" stroke="#94A3B8" strokeWidth="2" />
          {[
            { x: 65, h: 24, v: 'a₁=1', s: 'S₁=1' },
            { x: 125, h: 52, v: 'a₂=3', s: 'S₂=4' },
            { x: 185, h: 80, v: 'a₃=5', s: 'S₃=9' },
            { x: 245, h: 108, v: 'a₄=7', s: 'S₄=16' },
          ].map((b) => (
            <g key={b.v}>
              <rect x={b.x} y={165 - b.h} width="42" height={b.h} rx="6" fill="rgba(167,232,107,0.25)" stroke="#A7E86B" strokeWidth="2" />
              <text x={b.x + 21} y={165 - b.h - 8} textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="800">{b.v}</text>
              <text x={b.x + 21} y="182" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="700">{b.s}</text>
            </g>
          ))}
          <text x="180" y="28" textAnchor="middle" fill="#FAF8F2" fontSize="13" fontWeight="800">a = 1, d = 2  ⇒  Sₙ = n²</text>
          <text x="180" y="200" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="700">S₇ = 7² = 49  |  S₁₇ = 17² = 289</text>
        </svg>
      )

    case 'math_coordinate_section':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Line segment AB joining (1, -5) and (-4, 5) divided by x-axis at (-3/2, 0)">
          <line x1="30" y1="105" x2="330" y2="105" stroke="#94A3B8" strokeWidth="2" />
          <line x1="200" y1="18" x2="200" y2="195" stroke="#94A3B8" strokeWidth="2" />
          <line x1="100" y1="35" x2="225" y2="175" stroke="#FBBF24" strokeWidth="2.5" />
          <circle cx="100" cy="35" r="5" fill="#93C5FD" />
          <circle cx="225" cy="175" r="5" fill="#93C5FD" />
          <circle cx="162.5" cy="105" r="6" fill="#A7E86B" />
          <text x="108" y="32" fill="#93C5FD" fontSize="12" fontWeight="800">B(−4, 5)</text>
          <text x="234" y="178" fill="#93C5FD" fontSize="12" fontWeight="800">A(1, −5)</text>
          <text x="100" y="124" fill="#A7E86B" fontSize="12" fontWeight="800">P(−3/2, 0)</text>
          <text x="305" y="98" fill="#CBD5E1" fontSize="11" fontWeight="700">x-axis (y=0)</text>
          <text x="265" y="65" fill="#FBBF24" fontSize="12" fontWeight="800">Ratio 1 : 1</text>
        </svg>
      )

    case 'math_statistics_median':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Grouped frequency bars highlighting median class 20-30">
          <line x1="35" y1="162" x2="330" y2="162" stroke="#94A3B8" strokeWidth="2" />
          {[
            { x: 48, h: 25, lbl: '0-10', f: '5', med: false },
            { x: 94, h: 40, lbl: '10-20', f: 'x=8', med: false },
            { x: 140, h: 100, lbl: '20-30', f: 'f=20', med: true },
            { x: 186, h: 75, lbl: '30-40', f: '15', med: false },
            { x: 232, h: 35, lbl: '40-50', f: 'y=7', med: false },
            { x: 278, h: 25, lbl: '50-60', f: '5', med: false },
          ].map((c) => (
            <g key={c.lbl}>
              <rect
                x={c.x}
                y={162 - c.h}
                width="36"
                height={c.h}
                rx="5"
                fill={c.med ? 'rgba(167,232,107,0.34)' : 'rgba(147,197,253,0.16)'}
                stroke={c.med ? '#A7E86B' : '#93C5FD'}
                strokeWidth={c.med ? '2.5' : '1.5'}
              />
              <text x={c.x + 18} y={162 - c.h - 6} textAnchor="middle" fill={c.med ? '#A7E86B' : '#FAF8F2'} fontSize="10" fontWeight="800">
                {c.f}
              </text>
              <text x={c.x + 18} y="178" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="700">
                {c.lbl}
              </text>
            </g>
          ))}
          <text x="180" y="24" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">Median = 28.5 ∈ Class 20–30 (N = 60)</text>
          <text x="180" y="198" textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="700">l = 20, h = 10, f = 20, cf = 5 + x</text>
        </svg>
      )

    case 'sci_ohm_heating':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="V-I linear graph with slope R and Joule heating circuit">
          <line x1="45" y1="158" x2="175" y2="158" stroke="#94A3B8" strokeWidth="2" />
          <line x1="45" y1="35" x2="45" y2="158" stroke="#94A3B8" strokeWidth="2" />
          <line x1="45" y1="158" x2="165" y2="48" stroke="#A7E86B" strokeWidth="3" />
          <text x="110" y="176" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="700">Current I (A)</text>
          <text x="26" y="96" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="700" transform="rotate(-90 26 96)">Voltage V</text>
          <text x="112" y="76" fill="#A7E86B" fontSize="11" fontWeight="800">Slope = R</text>
          {/* Heater block */}
          <rect x="200" y="42" width="138" height="120" rx="14" fill="rgba(251,191,36,0.12)" stroke="#FBBF24" strokeWidth="2" />
          <text x="269" y="68" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">Joule’s Law</text>
          <text x="269" y="94" textAnchor="middle" fill="#FAF8F2" fontSize="14" fontWeight="800">H = I² R t</text>
          <text x="269" y="118" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="700">P = I²R = 15² × 8</text>
          <text x="269" y="140" textAnchor="middle" fill="#A7E86B" fontSize="13" fontWeight="800">= 1800 J/s</text>
        </svg>
      )

    case 'sci_solenoid_field':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Solenoid magnetic field lines showing uniform parallel lines inside">
          {/* Outer curved field lines */}
          <path d="M 90 85 C 40 35, 320 35, 270 85" fill="none" stroke="#93C5FD" strokeWidth="1.8" />
          <path d="M 90 125 C 40 175, 320 175, 270 125" fill="none" stroke="#93C5FD" strokeWidth="1.8" />
          {/* Inner uniform parallel lines */}
          <line x1="70" y1="95" x2="290" y2="95" stroke="#A7E86B" strokeWidth="2" />
          <line x1="70" y1="105" x2="290" y2="105" stroke="#A7E86B" strokeWidth="2" />
          <line x1="70" y1="115" x2="290" y2="115" stroke="#A7E86B" strokeWidth="2" />
          {/* Coil loops */}
          {[110, 138, 166, 194, 222, 250].map((cx) => (
            <ellipse key={cx} cx={cx} cy="105" rx="9" ry="28" fill="none" stroke="#FBBF24" strokeWidth="2.5" />
          ))}
          <text x="72" y="82" fill="#FB7185" fontSize="14" fontWeight="800">S</text>
          <text x="278" y="82" fill="#A7E86B" fontSize="14" fontWeight="800">N</text>
          <text x="180" y="26" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="700">Outside: N → S (like bar magnet)</text>
          <text x="180" y="194" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">Inside: Uniform Parallel Field</text>
        </svg>
      )

    case 'sci_redox_transfer':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Redox reaction MnO2 + 4HCl to MnCl2 + 2H2O + Cl2">
          <rect x="24" y="34" width="312" height="44" rx="12" fill="rgba(167,232,107,0.12)" stroke="#A7E86B" strokeWidth="2" />
          <text x="180" y="61" textAnchor="middle" fill="#FAF8F2" fontSize="13" fontWeight="800">MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂</text>
          <rect x="24" y="96" width="148" height="84" rx="12" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" strokeWidth="2" />
          <text x="98" y="118" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="800">Reduction (−O)</text>
          <text x="98" y="140" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="700">MnO₂ → MnCl₂</text>
          <text x="98" y="164" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="700">Oxidising Agent: MnO₂</text>
          <rect x="188" y="96" width="148" height="84" rx="12" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" strokeWidth="2" />
          <text x="262" y="118" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">Oxidation (−H)</text>
          <text x="262" y="140" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="700">HCl → Cl₂</text>
          <text x="262" y="164" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">Reducing Agent: HCl</text>
        </svg>
      )

    case 'sci_electrolytic_refining':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Electrolytic refining of copper setup">
          <rect x="55" y="48" width="250" height="122" rx="12" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" strokeWidth="2.5" />
          <rect x="96" y="28" width="32" height="106" rx="4" fill="#B45309" stroke="#FBBF24" strokeWidth="2" />
          <rect x="234" y="28" width="18" height="106" rx="4" fill="#F59E0B" stroke="#A7E86B" strokeWidth="2" />
          {/* Anode mud */}
          <ellipse cx="112" cy="160" rx="28" ry="8" fill="#78716C" />
          <text x="112" y="20" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="800">Anode (+): Impure Cu</text>
          <text x="243" y="20" textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="800">Cathode (−): Pure Cu</text>
          <text x="180" y="110" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="800">Acidified CuSO₄(aq)</text>
          <text x="180" y="194" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="700">Insoluble impurities settle as Anode Mud</text>
        </svg>
      )

    case 'sci_soap_micelle':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Soap micelle with hydrophobic tails pointing toward oil droplet">
          <circle cx="180" cy="105" r="24" fill="#FBBF24" opacity="0.85" />
          <text x="180" y="109" textAnchor="middle" fill="#08150F" fontSize="11" fontWeight="800">Oil/Dirt</text>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180
            const x1 = 180 + Math.cos(rad) * 28
            const y1 = 105 + Math.sin(rad) * 28
            const x2 = 180 + Math.cos(rad) * 62
            const y2 = 105 + Math.sin(rad) * 62
            return (
              <g key={deg}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#A7E86B" strokeWidth="2.5" strokeDasharray="3 2" />
                <circle cx={x2} cy={y2} r="6.5" fill="#38BDF8" stroke="#FAF8F2" strokeWidth="1.5" />
              </g>
            )
          })}
          <text x="180" y="20" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="800">Hydrophilic Ionic Head (Na⁺) → Water</text>
          <text x="180" y="196" textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="800">Hydrophobic Tail → Trapped Oil Droplet</text>
        </svg>
      )

    case 'sci_ph_scale':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="pH scale from 0 to 14 with tooth decay below 5.5">
          <defs>
            <linearGradient id="phGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="50%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <rect x="30" y="54" width="300" height="24" rx="12" fill="url(#phGrad)" />
          <text x="36" y="44" fill="#FB7185" fontSize="11" fontWeight="800">0 (Strong Acid)</text>
          <text x="180" y="44" textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="800">7 (Neutral)</text>
          <text x="324" y="44" textAnchor="end" fill="#93C5FD" fontSize="11" fontWeight="800">14 (Strong Base)</text>
          <line x1="148" y1="50" x2="148" y2="110" stroke="#FBBF24" strokeWidth="2" strokeDasharray="3 3" />
          <text x="148" y="124" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="800">pH &lt; 5.5: Tooth Decay</text>
          <rect x="30" y="142" width="300" height="46" rx="10" fill="rgba(167,232,107,0.12)" stroke="#A7E86B" strokeWidth="1.8" />
          <text x="180" y="162" textAnchor="middle" fill="#FAF8F2" fontSize="11" fontWeight="800">CaSO₄·2H₂O (Gypsum) —(373 K)→ CaSO₄·½H₂O (PoP)</text>
          <text x="180" y="179" textAnchor="middle" fill="#A7E86B" fontSize="10" fontWeight="700">+ 1½ H₂O  (Moisture-proof storage required)</text>
        </svg>
      )

    case 'sci_heart_double_circ':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Double circulation schematic: Lungs, 4-chamber heart, and Body">
          <rect x="132" y="16" width="96" height="32" rx="10" fill="rgba(167,232,107,0.18)" stroke="#A7E86B" strokeWidth="2" />
          <text x="180" y="36" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">LUNGS (O₂)</text>
          <rect x="115" y="72" width="130" height="66" rx="12" fill="rgba(255,255,255,0.06)" stroke="#FAF8F2" strokeWidth="2" />
          <line x1="180" y1="72" x2="180" y2="138" stroke="#FAF8F2" strokeWidth="1.5" />
          <line x1="115" y1="105" x2="245" y2="105" stroke="#FAF8F2" strokeWidth="1.5" />
          <text x="147" y="93" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="800">RA</text>
          <text x="147" y="126" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="800">RV</text>
          <text x="213" y="93" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="800">LA</text>
          <text x="213" y="126" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="800">LV</text>
          <rect x="132" y="162" width="96" height="32" rx="10" fill="rgba(251,191,36,0.16)" stroke="#FBBF24" strokeWidth="2" />
          <text x="180" y="182" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">BODY ORGANS</text>
          {/* Paths */}
          <path d="M 115 122 H 68 V 32 H 132" fill="none" stroke="#93C5FD" strokeWidth="2" />
          <path d="M 228 32 H 292 V 88 H 245" fill="none" stroke="#FB7185" strokeWidth="2" />
          <path d="M 245 122 H 292 V 178 H 228" fill="none" stroke="#FB7185" strokeWidth="2" />
          <path d="M 132 178 H 68 V 88 H 115" fill="none" stroke="#93C5FD" strokeWidth="2" />
          <text x="34" y="84" fill="#93C5FD" fontSize="10" fontWeight="700">Deoxy</text>
          <text x="302" y="84" fill="#FB7185" fontSize="10" fontWeight="700">Oxy</text>
        </svg>
      )

    case 'sci_nephron':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Nephron showing Bowman's capsule, glomerulus, tubule, and collecting duct">
          <path d="M 75 45 C 45 45, 45 105, 75 105" fill="none" stroke="#FBBF24" strokeWidth="4" />
          <circle cx="82" cy="75" r="14" fill="rgba(251,113,133,0.35)" stroke="#FB7185" strokeWidth="2" />
          <path d="M 75 105 Q 115 110 125 145 T 185 155 Q 225 155 225 85 T 280 75" fill="none" stroke="#A7E86B" strokeWidth="4" />
          <line x1="280" y1="32" x2="280" y2="185" stroke="#93C5FD" strokeWidth="6" strokeLinecap="round" />
          <text x="82" y="28" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="800">Glomerulus</text>
          <text x="48" y="126" fill="#FBBF24" fontSize="11" fontWeight="800">Bowman’s Capsule</text>
          <text x="160" y="182" textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="800">Tubule (Reabsorption)</text>
          <text x="292" y="110" fill="#93C5FD" fontSize="11" fontWeight="800">Collecting</text>
          <text x="292" y="124" fill="#93C5FD" fontSize="11" fontWeight="800">Duct</text>
        </svg>
      )

    case 'sci_reflex_arc':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Reflex arc pathway from receptor to spinal cord to effector">
          <rect x="22" y="34" width="102" height="44" rx="10" fill="rgba(251,113,133,0.18)" stroke="#FB7185" strokeWidth="2" />
          <text x="73" y="54" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="800">Receptor (Skin)</text>
          <text x="73" y="69" textAnchor="middle" fill="#FAF8F2" fontSize="10" fontWeight="700">Heat Stimulus</text>
          <rect x="228" y="68" width="108" height="72" rx="14" fill="rgba(147,197,253,0.18)" stroke="#93C5FD" strokeWidth="2" />
          <text x="282" y="100" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="800">Spinal Cord</text>
          <text x="282" y="118" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="700">(Relay Neuron)</text>
          <rect x="22" y="132" width="102" height="44" rx="10" fill="rgba(167,232,107,0.18)" stroke="#A7E86B" strokeWidth="2" />
          <text x="73" y="152" textAnchor="middle" fill="#A7E86B" fontSize="11" fontWeight="800">Effector (Muscle)</text>
          <text x="73" y="167" textAnchor="middle" fill="#FAF8F2" fontSize="10" fontWeight="700">Pulls Hand Back</text>
          <line x1="124" y1="56" x2="228" y2="88" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="228" y1="120" x2="124" y2="154" stroke="#A7E86B" strokeWidth="2.5" />
          <text x="176" y="58" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="800">Sensory Neuron →</text>
          <text x="176" y="156" textAnchor="middle" fill="#A7E86B" fontSize="10" fontWeight="800">← Motor Neuron</text>
        </svg>
      )

    case 'sci_sex_determination':
      return (
        <svg viewBox="0 0 360 210" className="w-full h-auto" role="img" aria-label="Human sex determination cross XX mother and XY father">
          <rect x="52" y="22" width="84" height="34" rx="10" fill="rgba(251,113,133,0.18)" stroke="#FB7185" strokeWidth="2" />
          <text x="94" y="43" textAnchor="middle" fill="#FB7185" fontSize="12" fontWeight="800">Mother: XX</text>
          <rect x="224" y="22" width="84" height="34" rx="10" fill="rgba(147,197,253,0.18)" stroke="#93C5FD" strokeWidth="2" />
          <text x="266" y="43" textAnchor="middle" fill="#93C5FD" fontSize="12" fontWeight="800">Father: XY</text>
          <text x="94" y="84" textAnchor="middle" fill="#FAF8F2" fontSize="12" fontWeight="800">Gametes: X</text>
          <text x="236" y="84" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="800">X</text>
          <text x="296" y="84" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">Y</text>
          <line x1="94" y1="92" x2="114" y2="132" stroke="#FB7185" strokeWidth="2" />
          <line x1="236" y1="92" x2="114" y2="132" stroke="#FBBF24" strokeWidth="2" />
          <line x1="94" y1="92" x2="246" y2="132" stroke="#FB7185" strokeWidth="2" />
          <line x1="296" y1="92" x2="246" y2="132" stroke="#A7E86B" strokeWidth="2" />
          <rect x="52" y="136" width="124" height="44" rx="10" fill="rgba(251,113,133,0.16)" stroke="#FB7185" strokeWidth="2" />
          <text x="114" y="156" textAnchor="middle" fill="#FB7185" fontSize="12" fontWeight="800">XX (Girl)</text>
          <text x="114" y="172" textAnchor="middle" fill="#FAF8F2" fontSize="11" fontWeight="700">50% Probability</text>
          <rect x="186" y="136" width="124" height="44" rx="10" fill="rgba(167,232,107,0.16)" stroke="#A7E86B" strokeWidth="2" />
          <text x="248" y="156" textAnchor="middle" fill="#A7E86B" fontSize="12" fontWeight="800">XY (Boy)</text>
          <text x="248" y="172" textAnchor="middle" fill="#FAF8F2" fontSize="11" fontWeight="700">50% Probability</text>
        </svg>
      )
  }
}
