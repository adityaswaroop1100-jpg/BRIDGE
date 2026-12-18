export type PyqSubject = 'math' | 'science'
export type ScienceBranch = 'physics' | 'chemistry' | 'biology'

export type PyqDiagramId =
  | 'math_right_triangle'
  | 'math_circle_tangent'
  | 'math_lighthouse'
  | 'math_quadratic_train'
  | 'math_cylinder_dome'
  | 'math_irrational_proof'
  | 'math_linear_intersect'
  | 'math_ap_bars'
  | 'math_coordinate_section'
  | 'math_statistics_median'
  | 'sci_lens_power'
  | 'sci_glass_slab'
  | 'sci_resistivity_parallel'
  | 'sci_ohm_heating'
  | 'sci_solenoid_field'
  | 'sci_chlor_alkali'
  | 'sci_redox_transfer'
  | 'sci_electrolytic_refining'
  | 'sci_soap_micelle'
  | 'sci_ph_scale'
  | 'sci_flower_parts'
  | 'sci_heart_double_circ'
  | 'sci_nephron'
  | 'sci_reflex_arc'
  | 'sci_sex_determination'

export interface ImportantBoardQuestion {
  id: string
  subject: PyqSubject
  scienceBranch?: ScienceBranch
  chapter: string
  sourceTag: string
  marks: number
  question: string
  diagramId: PyqDiagramId
  diagramCaption: string
  answerSteps: { label: string; text: string }[]
  finalAnswer: string
  examinerTip: string
}

export const IMPORTANT_BOARD_QUESTIONS: ImportantBoardQuestion[] = [
  // ============================================================
  // MATHEMATICS (10 Questions)
  // ============================================================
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
  {
    id: 'math-q6-real-numbers-irrational',
    subject: 'math',
    chapter: 'Ch 1: Real Numbers',
    sourceTag: 'CBSE 2024 Std Q26 & 2023 Q27 • 3 Marks',
    marks: 3,
    question:
      'Given that √5 is an irrational number, prove that 3 + 2√5 is an irrational number.',
    diagramId: 'math_irrational_proof',
    diagramCaption: 'Proof by contradiction isolating √5 = (a − 3b) / 2b as a rational number.',
    answerSteps: [
      {
        label: 'Assumption (Contradiction)',
        text: 'Let us assume, to the contrary, that 3 + 2√5 is a rational number.',
      },
      {
        label: 'Express as p/q',
        text: 'Then we can find coprime integers a and b (b ≠ 0) such that 3 + 2√5 = a / b.',
      },
      {
        label: 'Isolate √5',
        text: '2√5 = (a / b) − 3 = (a − 3b) / b ⇒ √5 = (a − 3b) / (2b).',
      },
      {
        label: 'Contradiction',
        text: 'Since a and b are integers and b ≠ 0, (a − 3b) / (2b) is a rational number. This implies √5 is rational, which contradicts the given fact that √5 is irrational.',
      },
    ],
    finalAnswer: 'Our assumption is wrong; hence 3 + 2√5 is an irrational number.',
    examinerTip: 'Always state that a and b are integers with b ≠ 0 when concluding (a − 3b)/(2b) is rational.',
  },
  {
    id: 'math-q7-linear-equations-fraction',
    subject: 'math',
    chapter: 'Ch 3: Pair of Linear Equations',
    sourceTag: 'CBSE 2024 Std Q28 & 2023 Q29 • 3 Marks',
    marks: 3,
    question:
      'A fraction becomes 1/3 when 1 is subtracted from the numerator and it becomes 1/4 when 8 is added to its denominator. Find the fraction.',
    diagramId: 'math_linear_intersect',
    diagramCaption: 'Intersecting lines 3x − y = 3 and 4x − y = 8 meeting at (5, 12).',
    answerSteps: [
      {
        label: 'Let Fraction',
        text: 'Let the numerator be x and the denominator be y (y ≠ 0), so the fraction is x / y.',
      },
      {
        label: 'Equation 1',
        text: '(x − 1) / y = 1 / 3 ⇒ 3x − 3 = y ⇒ 3x − y = 3  ...(i)',
      },
      {
        label: 'Equation 2',
        text: 'x / (y + 8) = 1 / 4 ⇒ 4x = y + 8 ⇒ 4x − y = 8  ...(ii)',
      },
      {
        label: 'Elimination',
        text: 'Subtracting (i) from (ii): (4x − y) − (3x − y) = 8 − 3 ⇒ x = 5. Substituting x = 5 in (i): 3(5) − y = 3 ⇒ y = 12.',
      },
    ],
    finalAnswer: 'The required fraction is 5/12.',
    examinerTip: 'Verify both conditions quickly: (5−1)/12 = 4/12 = 1/3, and 5/(12+8) = 5/20 = 1/4.',
  },
  {
    id: 'math-q8-ap-sum-terms',
    subject: 'math',
    chapter: 'Ch 5: Arithmetic Progressions',
    sourceTag: 'CBSE 2024 Std Q32 & 2022 Term 2 • 5 Marks',
    marks: 5,
    question:
      'If the sum of the first 7 terms of an A.P. is 49 and that of its first 17 terms is 289, find the sum of the first n terms of the A.P.',
    diagramId: 'math_ap_bars',
    diagramCaption: 'A.P. with a = 1, d = 2 giving odd numbers 1, 3, 5, 7… whose partial sums equal n².',
    answerSteps: [
      {
        label: 'Formula',
        text: 'Sum of first n terms of an A.P.: Sₙ = (n / 2)[2a + (n − 1)d].',
      },
      {
        label: 'Condition 1 (S₇ = 49)',
        text: '(7 / 2)[2a + 6d] = 49 ⇒ 7(a + 3d) = 49 ⇒ a + 3d = 7  ...(i)',
      },
      {
        label: 'Condition 2 (S₁₇ = 289)',
        text: '(17 / 2)[2a + 16d] = 289 ⇒ 17(a + 8d) = 289 ⇒ a + 8d = 17  ...(ii)',
      },
      {
        label: 'Find a & d',
        text: 'Subtract (i) from (ii): 5d = 10 ⇒ d = 2. From (i): a + 3(2) = 7 ⇒ a = 1.',
      },
      {
        label: 'Find Sₙ',
        text: 'Sₙ = (n / 2)[2(1) + (n − 1)(2)] = (n / 2)[2 + 2n − 2] = (n / 2)(2n) = n².',
      },
    ],
    finalAnswer: 'Sum of the first n terms, Sₙ = n².',
    examinerTip: 'Dividing by 2 inside the bracket [2a + (n−1)d] early keeps equations small and clean.',
  },
  {
    id: 'math-q9-coordinate-section',
    subject: 'math',
    chapter: 'Ch 7: Coordinate Geometry',
    sourceTag: 'CBSE 2024 Std Q27 & 2023 Q26 • 3 Marks',
    marks: 3,
    question:
      'Find the ratio in which the line segment joining A(1, −5) and B(−4, 5) is divided by the x-axis. Also find the coordinates of the point of division.',
    diagramId: 'math_coordinate_section',
    diagramCaption: 'Segment AB joining A(1, −5) and B(−4, 5) cut by the x-axis at P(−3/2, 0) in ratio 1 : 1.',
    answerSteps: [
      {
        label: 'Point on x-axis',
        text: 'Any point on the x-axis has y-coordinate 0. Let the point of division be P(x, 0) and let it divide AB in the ratio k : 1.',
      },
      {
        label: 'Section Formula (y-coord)',
        text: 'y = (k·y₂ + 1·y₁) / (k + 1) ⇒ 0 = (k(5) + 1(−5)) / (k + 1) ⇒ 5k − 5 = 0 ⇒ k = 1.',
      },
      {
        label: 'Ratio',
        text: 'Therefore, the x-axis divides AB in the ratio 1 : 1 (P is the midpoint of AB).',
      },
      {
        label: 'Find x-coordinate',
        text: 'x = (1(−4) + 1(1)) / (1 + 1) = −3 / 2.',
      },
    ],
    finalAnswer: 'Ratio = 1 : 1; Coordinates of the point of division = (−3/2, 0).',
    examinerTip: 'Always take the unknown ratio as k : 1—it reduces two unknowns to one.',
  },
  {
    id: 'math-q10-statistics-median',
    subject: 'math',
    chapter: 'Ch 13: Statistics (Median)',
    sourceTag: 'CBSE 2025 Std Q35 & 2023 Q34 • 5 Marks',
    marks: 5,
    question:
      'If the median of the distribution given below is 28.5, find the values of x and y when total frequency N = 60. Classes: 0–10 (5), 10–20 (x), 20–30 (20), 30–40 (15), 40–50 (y), 50–60 (5).',
    diagramId: 'math_statistics_median',
    diagramCaption: 'Grouped frequency table highlighting Median Class 20–30 (l = 20, f = 20, cf = 5 + x).',
    answerSteps: [
      {
        label: 'Total Frequency Relation',
        text: '5 + x + 20 + 15 + y + 5 = 60 ⇒ 45 + x + y = 60 ⇒ x + y = 15  ...(i)',
      },
      {
        label: 'Identify Median Class',
        text: 'Since Median = 28.5 lies between 20 and 30, the Median Class is 20–30. Thus l = 20, h = 10, f = 20, cf = 5 + x, and N/2 = 30.',
      },
      {
        label: 'Apply Median Formula',
        text: 'Median = l + [(N/2 − cf) / f] × h ⇒ 28.5 = 20 + [(30 − (5 + x)) / 20] × 10.',
      },
      {
        label: 'Solve for x & y',
        text: '8.5 = (25 − x) / 2 ⇒ 17 = 25 − x ⇒ x = 8. From (i): 8 + y = 15 ⇒ y = 7.',
      },
    ],
    finalAnswer: 'x = 8 and y = 7.',
    examinerTip: 'Never pick the median class using N/2 when frequencies are missing; pick it directly from the given Median value (28.5 ∈ 20–30).',
  },

  // ============================================================
  // SCIENCE — PHYSICS (5 Questions)
  // ============================================================
  {
    id: 'sci-q1-lens-power',
    subject: 'science',
    scienceBranch: 'physics',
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
    scienceBranch: 'physics',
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
    scienceBranch: 'physics',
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
    id: 'sci-phy-q4-ohm-heating',
    subject: 'science',
    scienceBranch: 'physics',
    chapter: 'Ch 11: Electricity (Joule Heating & Power)',
    sourceTag: 'CBSE 2024 Science Q36 & 2023 Q31 • 5 Marks',
    marks: 5,
    question:
      '(a) State Joule’s law of heating and write its mathematical expression. (b) An electric heater of resistance 8 Ω draws 15 A from the service mains for 2 hours. Calculate the rate at which heat is developed in the heater. (c) Why is tungsten used in bulb filaments?',
    diagramId: 'sci_ohm_heating',
    diagramCaption: 'V–I linear graph (slope = R) and Joule heating circuit H = I²Rt.',
    answerSteps: [
      {
        label: '(a) Joule’s Law',
        text: 'Heat produced in a resistor is directly proportional to (i) square of current (I²), (ii) resistance (R), and (iii) time (t): H = I²Rt.',
      },
      {
        label: '(b) Rate of Heat (Power)',
        text: 'Rate of heat developed = Thermal Power P = H / t = I²R. Given I = 15 A, R = 8 Ω: P = (15)² × 8 = 225 × 8 = 1800 W (or 1800 J/s).',
      },
      {
        label: '(c) Tungsten Filament',
        text: 'Tungsten has a very high melting point (3380 °C), high resistivity, and does not oxidise easily when enclosed with inert gases like N₂ or Ar.',
      },
    ],
    finalAnswer: 'H = I²Rt; Rate of heat developed = 1800 J/s (1.8 kW).',
    examinerTip: '"Rate at which heat is developed" means Power (H/t = I²R in J/s or W)—do not multiply by 2 hours unless total Heat H is asked.',
  },
  {
    id: 'sci-phy-q5-solenoid-flemings',
    subject: 'science',
    scienceBranch: 'physics',
    chapter: 'Ch 12: Magnetic Effects of Current',
    sourceTag: 'CBSE 2024 Science Q35 & 2023 Q28 • 5 Marks',
    marks: 5,
    question:
      '(a) Draw magnetic field lines inside and around a current-carrying solenoid. What does the pattern inside indicate? (b) State Fleming’s Left-Hand Rule. (c) Why is earthing necessary for metallic electrical appliances?',
    diagramId: 'sci_solenoid_field',
    diagramCaption: 'Current-carrying solenoid showing N/S poles and parallel uniform magnetic field lines inside.',
    answerSteps: [
      {
        label: '(a) Solenoid Field',
        text: 'Outside, field lines run from North to South pole (like a bar magnet). Inside, field lines are parallel and equidistant, indicating a uniform magnetic field at all points inside.',
      },
      {
        label: '(b) Fleming’s Left-Hand Rule',
        text: 'Stretch thumb, forefinger, and middle finger of left hand mutually perpendicular: Forefinger = Magnetic Field (B), Middle finger = Current (I), Thumb = Force/Motion (F).',
      },
      {
        label: '(c) Purpose of Earthing',
        text: 'Earth wire provides a low-resistance conducting path to the ground so that any leakage of current to the metallic body keeps its potential equal to earth, preventing severe electric shock.',
      },
    ],
    finalAnswer: 'Inside a solenoid the magnetic field is uniform; Fleming’s Left-Hand Rule gives force direction.',
    examinerTip: 'Label both N and S poles and draw arrows on the field lines (N → S outside, S → N inside).',
  },

  // ============================================================
  // SCIENCE — CHEMISTRY (5 Questions)
  // ============================================================
  {
    id: 'sci-q4-chlor-alkali',
    subject: 'science',
    scienceBranch: 'chemistry',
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
    id: 'sci-chem-q2-redox',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 1: Chemical Reactions & Equations',
    sourceTag: 'CBSE 2024 Science Q22 & 2023 Q27 • 3 Marks',
    marks: 3,
    question:
      'In the reaction MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂: (a) Identify the substance oxidised and reduced. (b) Name the oxidising agent and reducing agent. (c) Why do we store silver chloride in dark-coloured bottles?',
    diagramId: 'sci_redox_transfer',
    diagramCaption: 'Redox electron/oxygen transfer: MnO₂ loses O (reduced) while HCl loses H (oxidised to Cl₂).',
    answerSteps: [
      {
        label: '(a) Oxidised & Reduced',
        text: 'HCl loses hydrogen to form Cl₂ ⇒ HCl is oxidised. MnO₂ loses oxygen to form MnCl₂ ⇒ MnO₂ is reduced.',
      },
      {
        label: '(b) Agents',
        text: 'Oxidising agent (causes oxidation, gets reduced itself) = MnO₂. Reducing agent (causes reduction, gets oxidised itself) = HCl.',
      },
      {
        label: '(c) Dark Bottles for AgCl',
        text: 'Silver chloride undergoes photolytic decomposition in sunlight: 2AgCl(s) —(sunlight)→ 2Ag(s) + Cl₂(g). Dark bottles block light and prevent decomposition.',
      },
    ],
    finalAnswer: 'Oxidised: HCl; Reduced: MnO₂; Oxidising agent: MnO₂; Reducing agent: HCl.',
    examinerTip: 'Never write products (MnCl₂ or Cl₂) as the oxidising/reducing agent—agents are always reactants.',
  },
  {
    id: 'sci-chem-q3-electrolytic-refining',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 3: Metals and Non-Metals',
    sourceTag: 'CBSE 2024 Science Q34 & 2023 Q34 • 5 Marks',
    marks: 5,
    question:
      '(a) Explain the electrolytic refining of impure copper with a labelled diagram, naming anode, cathode, electrolyte, and anode mud. (b) Write the balanced equation for the Thermite reaction and state one use.',
    diagramId: 'sci_electrolytic_refining',
    diagramCaption: 'Electrolytic refining cell: impure Cu anode, pure Cu cathode, CuSO₄(aq) electrolyte, and anode mud.',
    answerSteps: [
      {
        label: '(a) Setup',
        text: 'Anode (+): Thick block of impure copper. Cathode (−): Thin strip of pure copper. Electrolyte: Acidified aqueous copper(II) sulphate (CuSO₄) solution.',
      },
      {
        label: '(a) Working & Anode Mud',
        text: 'On passing current, pure Cu from the anode dissolves into the electrolyte and an equivalent amount of pure Cu deposits on the cathode. Insoluble impurities settle below the anode as anode mud.',
      },
      {
        label: '(b) Thermite Reaction',
        text: 'Fe₂O₃(s) + 2Al(s) → 2Fe(l) + Al₂O₃(s) + Heat. Because the reaction is highly exothermic, molten iron is produced and used to join railway tracks or cracked machine parts.',
      },
    ],
    finalAnswer: 'Pure Cu deposits at cathode; insoluble impurities form anode mud; Thermite welds railway tracks.',
    examinerTip: 'Write "(acidified) CuSO₄ solution" explicitly—neutral CuSO₄ is not sufficient in CBSE marking schemes.',
  },
  {
    id: 'sci-chem-q4-ester-micelle',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 4: Carbon and its Compounds',
    sourceTag: 'CBSE 2025 Science Q34 & 2024 Q34 • 5 Marks',
    marks: 5,
    question:
      '(a) Write balanced equations for Esterification and Saponification. (b) Explain the cleansing action of soap with a micelle diagram. Why do soaps not form lather easily in hard water?',
    diagramId: 'sci_soap_micelle',
    diagramCaption: 'Soap micelle: hydrophobic hydrocarbon tails point inward toward oil/grease; ionic heads face water.',
    answerSteps: [
      {
        label: '(a) Esterification & Saponification',
        text: 'Esterification: CH₃COOH + C₂H₅OH —(conc. H₂SO₄)→ CH₃COOC₂H₅ + H₂O. Saponification: CH₃COOC₂H₅ + NaOH → C₂H₅OH + CH₃COONa.',
      },
      {
        label: '(b) Micelle Action',
        text: 'A soap molecule has an ionic hydrophilic head (faces water) and a long hydrocarbon hydrophobic tail (attaches to oily dirt). Clusters called micelles trap dirt in the centre and wash away with water.',
      },
      {
        label: '(c) Hard Water Scum',
        text: 'Ca²⁺ and Mg²⁺ ions in hard water react with soap to form an insoluble curdy precipitate called scum, wasting soap.',
      },
    ],
    finalAnswer: 'Ester (CH₃COOC₂H₅) is sweet-smelling; micelles emulsify grease; Ca²⁺/Mg²⁺ form scum.',
    examinerTip: 'Show conc. H₂SO₄ as catalyst/dehydrating agent above the arrow in Esterification.',
  },
  {
    id: 'sci-chem-q5-ph-pop',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 2: Acids, Bases & Salts (pH & PoP)',
    sourceTag: 'CBSE 2024 Science Q28 & 2022 Q11 • 3 Marks',
    marks: 3,
    question:
      '(a) How is Plaster of Paris prepared from Gypsum? Write the equation. (b) Why should Plaster of Paris be stored in a moisture-proof container? (c) Explain why tooth decay starts when mouth pH falls below 5.5.',
    diagramId: 'sci_ph_scale',
    diagramCaption: 'pH scale (0–14) showing H⁺/OH⁻ variation, tooth decay threshold (< 5.5), and Gypsum ↔ PoP conversion.',
    answerSteps: [
      {
        label: '(a) Preparation of PoP',
        text: 'Heating gypsum (CaSO₄·2H₂O) at 373 K (100 °C) loses water of crystallisation to form Plaster of Paris: CaSO₄·2H₂O —(373 K)→ CaSO₄·½H₂O + 1½H₂O.',
      },
      {
        label: '(b) Moisture-Proof Storage',
        text: 'PoP absorbs moisture and sets into a hard solid mass of gypsum (CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O), making it useless.',
      },
      {
        label: '(c) Tooth Decay (pH < 5.5)',
        text: 'Bacteria break down sugars to produce acid. Below pH 5.5, tooth enamel (calcium hydroxyapatite) begins to corrode.',
      },
    ],
    finalAnswer: 'PoP = CaSO₄·½H₂O (prepared at 373 K); sets to hard gypsum on contact with moisture.',
    examinerTip: 'Do not write temperature > 373 K—overheating forms dead-burnt plaster (anhydrous CaSO₄).',
  },

  // ============================================================
  // SCIENCE — BIOLOGY (5 Questions)
  // ============================================================
  {
    id: 'sci-q5-flower-pollination',
    subject: 'science',
    scienceBranch: 'biology',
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
  {
    id: 'sci-bio-q2-double-circulation',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 5: Life Processes (Heart & Circulation)',
    sourceTag: 'CBSE 2024 Science Q35 & 2023 Q35 • 5 Marks',
    marks: 5,
    question:
      '(a) Describe double circulation in human beings with a schematic diagram. (b) Why is it necessary to separate oxygenated and deoxygenated blood in mammals and birds? (c) Name the only artery carrying deoxygenated blood.',
    diagramId: 'sci_heart_double_circ',
    diagramCaption: 'Double circulation: Pulmonary circuit (RV → Lungs → LA) and Systemic circuit (LV → Body → RA).',
    answerSteps: [
      {
        label: '(a) Pulmonary & Systemic',
        text: 'Blood passes through the heart twice in one complete cycle: (1) Pulmonary circulation: Right Ventricle → Pulmonary Artery → Lungs (oxygenated) → Pulmonary Vein → Left Atrium. (2) Systemic circulation: Left Ventricle → Aorta → Body → Vena Cava → Right Atrium.',
      },
      {
        label: '(b) Need for Separation',
        text: 'Mammals and birds are warm-blooded and have high energy needs to maintain constant body temperature, requiring efficient, unmixed oxygen supply.',
      },
      {
        label: '(c) Exception Artery',
        text: 'Pulmonary artery carries deoxygenated blood from the right ventricle to the lungs.',
      },
    ],
    finalAnswer: 'Double circulation = Pulmonary + Systemic loops; Pulmonary artery carries deoxygenated blood.',
    examinerTip: 'Remember: Left side of the heart ALWAYS has oxygenated blood; Right side ALWAYS has deoxygenated blood.',
  },
  {
    id: 'sci-bio-q3-nephron',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 5: Life Processes (Excretion)',
    sourceTag: 'CBSE 2024 Science Q31 & 2022 Term 2 • 5 Marks',
    marks: 5,
    question:
      '(a) Draw a neat labelled diagram of a nephron. (b) Explain the three steps of urine formation: ultrafiltration, selective reabsorption, and tubular secretion. Name two substances selectively reabsorbed.',
    diagramId: 'sci_nephron',
    diagramCaption: 'Nephron showing Glomerulus, Bowman’s capsule, tubular loop (reabsorption), and collecting duct.',
    answerSteps: [
      {
        label: '(a) Ultrafiltration',
        text: 'Blood enters the glomerulus under high pressure; water, glucose, amino acids, salts, and urea filter into Bowman’s capsule as glomerular filtrate.',
      },
      {
        label: '(b) Selective Reabsorption',
        text: 'As filtrate flows along the renal tubule, useful substances—glucose, amino acids, salts, and most water (depending on body hydration)—are reabsorbed into surrounding capillaries.',
      },
      {
        label: '(c) Secretion & Excretion',
        text: 'Remaining waste (urea, excess water, ions) passes into the collecting duct as urine, flowing via ureters to the urinary bladder.',
      },
    ],
    finalAnswer: 'Useful substances like glucose and amino acids are selectively reabsorbed in the tubular part.',
    examinerTip: 'In the diagram, always label Glomerulus, Bowman’s capsule, Tubular part, and Collecting duct.',
  },
  {
    id: 'sci-bio-q4-reflex-arc',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 6: Control & Coordination (Reflex Arc)',
    sourceTag: 'CBSE 2024 Science Q35(b) & 2023 Q30 • 5 Marks',
    marks: 5,
    question:
      '(a) Trace the pathway of a reflex arc when you accidentally touch a hot object. (b) Why are reflex arcs evolved in animals? (c) How does an electrical impulse cross a synapse between two neurons?',
    diagramId: 'sci_reflex_arc',
    diagramCaption: 'Reflex arc: Receptor → Sensory neuron → Spinal cord (Relay) → Motor neuron → Effector muscle.',
    answerSteps: [
      {
        label: '(a) Reflex Arc Pathway',
        text: 'Stimulus (Heat) → Pain Receptors (Skin) → Sensory Neuron → Spinal Cord (Relay/Interneuron) → Motor Neuron → Effector (Arm Muscle) → Response (Hand pulled back).',
      },
      {
        label: '(b) Advantage of Reflex Arc',
        text: 'Thinking in the brain takes longer; reflex arcs process urgent signals in the spinal cord for rapid protective responses.',
      },
      {
        label: '(c) Synapse Transmission',
        text: 'At the axon terminal, the electrical impulse triggers release of chemical neurotransmitters, which cross the synaptic gap and start a fresh electrical impulse in the next neuron’s dendrite.',
      },
    ],
    finalAnswer: 'Receptor → Sensory → Spinal Cord → Motor → Effector; neurotransmitters bridge the synapse.',
    examinerTip: 'Use arrows (→) in sequence and clearly state that the reflex is coordinated in the spinal cord.',
  },
  {
    id: 'sci-bio-q5-mendel-sex',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 8: Heredity (Mendel & Sex Determination)',
    sourceTag: 'CBSE 2025 Science Q30 & 2023 Q35 • 5 Marks',
    marks: 5,
    question:
      '(a) State the F₂ phenotypic ratio of Mendel’s dihybrid cross (RrYy × RrYy). What does this cross prove? (b) Explain with a flow diagram how the sex of a newborn child is determined in human beings.',
    diagramId: 'sci_sex_determination',
    diagramCaption: 'Human sex determination cross: Mother (XX) × Father (XY) yielding 50% XX (girl) and 50% XY (boy).',
    answerSteps: [
      {
        label: '(a) Dihybrid Ratio & Law',
        text: 'F₂ phenotypic ratio = 9 : 3 : 3 : 1 (9 Round Yellow : 3 Round Green : 3 Wrinkled Yellow : 1 Wrinkled Green). It proves the Law of Independent Assortment—traits are inherited independently.',
      },
      {
        label: '(b) Gametes in Humans',
        text: 'Females have XX sex chromosomes (all ova carry X). Males have XY sex chromosomes (50% sperm carry X, 50% carry Y).',
      },
      {
        label: '(b) Fertilisation Outcome',
        text: 'X-sperm + X-ovum → XX (Female child, 50%). Y-sperm + X-ovum → XY (Male child, 50%). Thus, the father’s chromosome determines the sex of the child.',
      },
    ],
    finalAnswer: 'Dihybrid F₂ ratio = 9 : 3 : 3 : 1; Human sex probability = 50% XX (girl) : 50% XY (boy).',
    examinerTip: 'In sex determination, draw the cross showing gametes (X from mother; X and Y from father) for full marks.',
  },
]
