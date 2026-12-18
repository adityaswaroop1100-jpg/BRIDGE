export type PyqSubject = 'math' | 'science'

export interface ImportantBoardQuestion {
  id: string
  subject: PyqSubject
  chapter: string
  sourceTag: string
  marks: number
  question: string
  diagramId:
    | 'math_right_triangle'
    | 'math_circle_tangent'
    | 'math_lighthouse'
    | 'math_quadratic_train'
    | 'math_cylinder_dome'
    | 'sci_lens_power'
    | 'sci_glass_slab'
    | 'sci_resistivity_parallel'
    | 'sci_chlor_alkali'
    | 'sci_flower_parts'
  diagramCaption: string
  answerSteps: { label: string; text: string }[]
  finalAnswer: string
  examinerTip: string
}

export const IMPORTANT_BOARD_QUESTIONS: ImportantBoardQuestion[] = [
  // ---------------- MATHEMATICS ----------------
  {
    id: 'math-q1-triangles',
    subject: 'math',
    chapter: 'Ch 6: Triangles (Similarity)',
    sourceTag: 'CBSE 2025 Std Q33(b) • Repeated',
    marks: 5,
    question:
      'In △ABC, if AD ⊥ BC and AD² = BD · DC, then prove that ∠BAC = 90°.',
    diagramId: 'math_right_triangle',
    diagramCaption: '△ABC with altitude AD ⊥ BC splitting the base into segments BD and DC.',
    answerSteps: [
      {
        label: 'Given',
        text: 'In △ABC, AD ⊥ BC (so ∠ADB = ∠ADC = 90°) and AD² = BD · DC.',
      },
      {
        label: 'To Prove',
        text: '∠BAC = 90°.',
      },
      {
        label: 'Step 1 (Ratio from Given)',
        text: 'From AD² = BD · DC, rewrite as AD / BD = DC / AD.',
      },
      {
        label: 'Step 2 (SAS Similarity)',
        text: 'In △BDA and △ADC: ∠ADB = ∠ADC = 90° and BD / AD = AD / DC. Therefore, △BDA ∼ △ADC by SAS similarity.',
      },
      {
        label: 'Step 3 (Angle Sum)',
        text: 'Since △BDA ∼ △ADC, corresponding angles are equal: ∠BAD = ∠ACD (say x) and ∠ABD = ∠CAD (say y). In right △BDA, x + y = 90°.',
      },
    ],
    finalAnswer: '∠BAC = ∠BAD + ∠CAD = x + y = 90°. Hence proved.',
    examinerTip: 'Always state the exact similarity criterion (SAS) and show the angle-sum step clearly for full 5 marks.',
  },
  {
    id: 'math-q2-circle-tangent',
    subject: 'math',
    chapter: 'Ch 10: Circles (Tangents)',
    sourceTag: 'CBSE 2025 Std Q25 & 2022 Q6',
    marks: 3,
    question:
      'A person is standing at P outside a circular ground at a distance of 26 m from its centre O. The length of tangent PA from P to the circle is 10 m. Find the radius of the circular ground.',
    diagramId: 'math_circle_tangent',
    diagramCaption: 'Circle with centre O, external point P (OP = 26 m), and tangent PA = 10 m.',
    answerSteps: [
      {
        label: 'Theorem Used',
        text: 'The tangent at any point of a circle is perpendicular to the radius through the point of contact (Theorem 10.1). Thus, OA ⊥ PA, so ∠OAP = 90°.',
      },
      {
        label: 'Given Values',
        text: 'Distance from centre OP = 26 m (hypotenuse); tangent length PA = 10 m.',
      },
      {
        label: 'Pythagoras Theorem',
        text: 'In right △OAP: OP² = OA² + PA² ⇒ 26² = r² + 10² ⇒ 676 = r² + 100.',
      },
      {
        label: 'Solve for r',
        text: 'r² = 676 − 100 = 576 ⇒ r = √576 = 24 m.',
      },
    ],
    finalAnswer: 'Radius of the circular ground = 24 m.',
    examinerTip: '1 mark is reserved for stating Theorem 10.1 (radius ⊥ tangent) before applying Pythagoras.',
  },
  {
    id: 'math-q3-heights-distances',
    subject: 'math',
    chapter: 'Ch 9: Applications of Trigonometry',
    sourceTag: 'CBSE 2025 Std Case Study Q38 & 2022 Q9',
    marks: 4,
    question:
      'From the base of a lighthouse, the angle of elevation of the top C is 60°. From an observation deck 40 m vertically above the base, the angle of elevation of C is 45°. Find the height of the lighthouse. (Use √3 = 1.73)',
    diagramId: 'math_lighthouse',
    diagramCaption: 'Lighthouse CE with base-level elevation 60° and 40 m deck elevation 45°.',
    answerSteps: [
      {
        label: 'Setup',
        text: 'Let CE = H be the lighthouse height and horizontal distance AE = BD = x. Since deck height AB = 40 m, CD = H − 40.',
      },
      {
        label: 'From Deck (45°)',
        text: 'In right △BDC: tan 45° = CD / BD ⇒ 1 = (H − 40) / x ⇒ x = H − 40.',
      },
      {
        label: 'From Ground (60°)',
        text: 'In right △AEC: tan 60° = CE / AE ⇒ √3 = H / x ⇒ H = x√3.',
      },
      {
        label: 'Solve for H',
        text: 'Substitute x = H − 40: H = (H − 40)√3 ⇒ H(√3 − 1) = 40√3 ⇒ H = 40(1.73) / (1.73 − 1) = 69.2 / 0.73 ≈ 94.79 m.',
      },
    ],
    finalAnswer: 'Height of the lighthouse ≈ 94.79 m (or 20(3 + √3) m).',
    examinerTip: 'Draw both horizontal reference lines and mark both right-angled triangles clearly.',
  },
  {
    id: 'math-q4-quadratic-train',
    subject: 'math',
    chapter: 'Ch 4: Quadratic Equations',
    sourceTag: 'CBSE 2025 Std Q34(b) • 5 Marks',
    marks: 5,
    question:
      'A train travels a distance of 480 km at a uniform speed. If the speed had been 8 km/h less, it would have taken 3 hours more to cover the same distance. Find the usual speed of the train.',
    diagramId: 'math_quadratic_train',
    diagramCaption: 'Speed vs time relation leading to x² − 8x − 1280 = 0 with valid root x = 40 km/h.',
    answerSteps: [
      {
        label: 'Let Variable',
        text: 'Let the uniform speed of the train be x km/h. Original time = 480 / x hours.',
      },
      {
        label: 'New Condition',
        text: 'Reduced speed = (x − 8) km/h. New time = 480 / (x − 8) hours.',
      },
      {
        label: 'Form Equation',
        text: '480 / (x − 8) − 480 / x = 3 ⇒ 480 · 8 / [x(x − 8)] = 3 ⇒ x(x − 8) = 1280 ⇒ x² − 8x − 1280 = 0.',
      },
      {
        label: 'Factorise',
        text: 'x² − 40x + 32x − 1280 = 0 ⇒ (x − 40)(x + 32) = 0 ⇒ x = 40 or x = −32 (rejected as speed > 0).',
      },
    ],
    finalAnswer: 'Uniform speed of the train = 40 km/h.',
    examinerTip: 'Explicitly write why the negative root (x = −32) is rejected to avoid losing 0.5 mark.',
  },
  {
    id: 'math-q5-surface-volume',
    subject: 'math',
    chapter: 'Ch 12: Surface Areas & Volumes',
    sourceTag: 'CBSE 2025 Std Q30 & 2022 Sec C',
    marks: 4,
    question:
      'A room is in the form of a cylinder surmounted by a hemispherical dome. The base radius r of the hemisphere is half the height h of the cylindrical part (h = 2r). If r = 7 m, find the total volume of air in the room. (Use π = 22/7)',
    diagramId: 'math_cylinder_dome',
    diagramCaption: 'Cylindrical base (radius r, height h = 2r) topped by a hemispherical dome of radius r.',
    answerSteps: [
      {
        label: 'Given',
        text: 'Radius r = 7 m; height of cylindrical part h = 2r = 14 m.',
      },
      {
        label: 'Formula',
        text: 'Total Volume V = Volume of Cylinder + Volume of Hemisphere = πr²h + (2/3)πr³.',
      },
      {
        label: 'Substitute h = 2r',
        text: 'V = πr²(2r) + (2/3)πr³ = (8/3)πr³.',
      },
      {
        label: 'Calculate',
        text: 'V = (8/3) × (22/7) × 7 × 7 × 7 = (8 × 22 × 49) / 3 = 8624 / 3 ≈ 2874.67 m³.',
      },
    ],
    finalAnswer: 'Total volume of air in the room = 8624/3 m³ ≈ 2874.67 m³.',
    examinerTip: 'Factoring πr² out before substituting numbers prevents arithmetic errors.',
  },

  // ---------------- SCIENCE ----------------
  {
    id: 'sci-q1-lens-power',
    subject: 'science',
    chapter: 'Ch 9 & 10: Light & Human Eye',
    sourceTag: 'CBSE 2025 Science Q36(a) • 5 Marks',
    marks: 5,
    question:
      '(i) Power of a lens X is −2.5 D. Name the lens, find its focal length in cm, and state the eye defect it corrects. (ii) If magnification m = −2 for an object at 20 cm, state nature, size, position, and sign of image height.',
    diagramId: 'sci_lens_power',
    diagramCaption: 'Concave lens (P = −2.5 D, f = −40 cm) diverging rays vs Convex lens forming real inverted image (m = −2).',
    answerSteps: [
      {
        label: '(i) Lens & Focal Length',
        text: 'Negative power ⇒ Concave (diverging) lens. f = 1 / P = 1 / (−2.5) = −0.4 m = −40 cm. Used to correct Myopia (short-sightedness).',
      },
      {
        label: '(ii) Nature & Size',
        text: 'm = −2 (negative sign ⇒ Real and Inverted image; |m| = 2 > 1 ⇒ Magnified / twice the size of the object).',
      },
      {
        label: '(ii) Position & Height Sign',
        text: 'Using m = v / u: −2 = v / (−20) ⇒ v = +40 cm (40 cm on the other side of the convex lens). Since image is inverted, height h′ is negative.',
      },
      {
        label: '(iii) Convergence Rule',
        text: 'Smaller focal length (10 cm) has higher power (P = 10 D vs 5 D), so it bends light more strongly.',
      },
    ],
    finalAnswer: 'Concave lens, f = −40 cm (Myopia); Real, inverted, 2× magnified at v = +40 cm.',
    examinerTip: 'Always include the + or − sign with u, v, f, and P as per the New Cartesian Sign Convention.',
  },
  {
    id: 'sci-q2-glass-slab',
    subject: 'science',
    chapter: 'Ch 9: Refraction of Light',
    sourceTag: 'CBSE 2025 Science Q36(b) • 5 Marks',
    marks: 5,
    question:
      'Draw a ray diagram showing refraction of an oblique light ray through a rectangular glass slab. State Snell’s law of refraction. Differentiate between virtual images formed by convex and concave lenses.',
    diagramId: 'sci_glass_slab',
    diagramCaption: 'Oblique ray bending towards normal in glass (i > r) and emerging parallel (e = i) with lateral shift d.',
    answerSteps: [
      {
        label: 'Ray Behaviour',
        text: 'Air → Glass (rarer to denser): ray bends towards the normal (∠i > ∠r). Glass → Air (denser to rarer): ray bends away from the normal. Emergent ray is parallel to incident ray (∠e = ∠i) with lateral displacement d.',
      },
      {
        label: 'Snell’s Law',
        text: 'The ratio of sine of angle of incidence to sine of angle of refraction is constant for a given pair of media and colour of light: sin i / sin r = n₂₁.',
      },
      {
        label: 'Virtual Image Comparison',
        text: 'Convex lens forms a magnified virtual image only when the object is between F₁ and O. Concave lens always forms a diminished virtual image for any object position.',
      },
    ],
    finalAnswer: '∠i = ∠e (emergent ray parallel to incident ray); sin i / sin r = constant.',
    examinerTip: 'In the slab diagram, draw arrows on all three rays and show the dotted extended incident ray to mark lateral shift.',
  },
  {
    id: 'sci-q3-resistivity-parallel',
    subject: 'science',
    chapter: 'Ch 11: Electricity',
    sourceTag: 'CBSE 2025 Science Q33 & Q25 • 5 Marks',
    marks: 5,
    question:
      '(a) Write the relation between resistance R, length l, area A, and resistivity ρ; derive the SI unit of ρ. (b) Why are alloys used in heating devices? (c) A wire of resistance R is cut into 3 equal parts and joined in parallel; find Req.',
    diagramId: 'sci_resistivity_parallel',
    diagramCaption: 'Cylindrical conductor (l, A) and three equal R/3 segments connected in parallel.',
    answerSteps: [
      {
        label: '(a) Formula & SI Unit',
        text: 'R = ρ · (l / A) ⇒ ρ = R · A / l. SI unit = (Ω × m²) / m = Ω·m (ohm-metre).',
      },
      {
        label: '(b) Why Alloys?',
        text: 'Alloys (like Nichrome) have (i) higher resistivity than pure metals, and (ii) do not oxidise (burn) readily at high temperatures.',
      },
      {
        label: '(c) Parallel Combination',
        text: 'Each of the 3 equal parts has resistance R₁ = R / 3. In parallel: 1 / Req = 3/R + 3/R + 3/R = 9 / R ⇒ Req = R / 9.',
      },
    ],
    finalAnswer: 'SI unit of ρ is Ω·m; Equivalent resistance Req = R / 9.',
    examinerTip: 'Mention BOTH reasons for alloys (high resistivity AND resistance to oxidation at high temperature).',
  },
  {
    id: 'sci-q4-chlor-alkali',
    subject: 'science',
    chapter: 'Ch 2: Acids, Bases & Salts',
    sourceTag: 'CBSE 2025 Science Case Study Q37 • 4 Marks',
    marks: 4,
    question:
      '(a) Write the balanced equation for electrolysis of brine (Chlor-alkali process). (b) List uses of the products. (c) Mild non-corrosive basic salt A used in cooking is heated to form B (removes permanent hardness of water). Identify A & B.',
    diagramId: 'sci_chlor_alkali',
    diagramCaption: 'Chlor-Alkali cell producing Cl₂ at anode, H₂ at cathode, and NaOH solution.',
    answerSteps: [
      {
        label: '(a) Balanced Equation',
        text: '2NaCl(aq) + 2H₂O(l) —(electricity)→ 2NaOH(aq) + Cl₂(g) + H₂(g).',
      },
      {
        label: '(b) Products & Uses',
        text: 'Cl₂ (at anode): water disinfection, PVC. H₂ (at cathode): ammonia for fertilisers, margarine. NaOH (near cathode): soaps, detergents, paper making.',
      },
      {
        label: '(c) Identify A & B',
        text: 'A = Baking Soda (Sodium hydrogencarbonate, NaHCO₃). Heating: 2NaHCO₃ —(Δ)→ Na₂CO₃ + H₂O + CO₂. B = Sodium carbonate (Na₂CO₃), used to make washing soda for removing permanent hardness.',
      },
    ],
    finalAnswer: 'A = NaHCO₃ (Baking Soda), B = Na₂CO₃ (Sodium Carbonate).',
    examinerTip: 'Remember anode = Cl₂ (negative chloride ions move to +ve anode) and cathode = H₂.',
  },
  {
    id: 'sci-q5-flower-pollination',
    subject: 'science',
    chapter: 'Ch 7: How Do Organisms Reproduce?',
    sourceTag: 'CBSE 2025 Science Q35(b) • 5 Marks',
    marks: 5,
    question:
      '(i) Differentiate between self-pollination and cross-pollination. (ii) Identify parts A (Anther), B (Stigma), and C (Ovary) in the flower diagram and write one function of each.',
    diagramId: 'sci_flower_parts',
    diagramCaption: 'Longitudinal section of a bisexual flower showing Anther (A), Stigma (B), Style, and Ovary (C).',
    answerSteps: [
      {
        label: 'Self vs Cross-Pollination',
        text: 'Self-pollination: transfer of pollen from anther to stigma of the same flower (or same plant). Cross-pollination: transfer of pollen from anther of one flower to stigma of another flower on a different plant of the same species.',
      },
      {
        label: 'Part A — Anther',
        text: 'Part of the stamen (male reproductive organ); produces and releases pollen grains containing male germ cells.',
      },
      {
        label: 'Part B — Stigma',
        text: 'Sticky terminal part of the carpel/pistil; receives pollen grains during pollination.',
      },
      {
        label: 'Part C — Ovary',
        text: 'Swollen basal part of the pistil; contains ovules (female gametes) and develops into a fruit after fertilisation.',
      },
    ],
    finalAnswer: 'A = Anther (pollen), B = Stigma (receives pollen), C = Ovary (contains ovules → fruit).',
    examinerTip: 'After fertilisation, Ovary → Fruit and Ovule → Seed (frequently asked 1-mark follow-up).',
  },
]
