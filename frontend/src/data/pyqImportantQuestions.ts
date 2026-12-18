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
  | 'sci_concave_mirror_ray'
  | 'sci_convex_lens_ray'
  | 'sci_hypermetropia_prism'
  | 'sci_series_parallel_combo'
  | 'sci_domestic_circuit'
  | 'sci_thermal_decomp'
  | 'sci_bleaching_washing_soda'
  | 'sci_ionic_mgcl2'
  | 'sci_roasting_calcination'
  | 'sci_ethanol_reactions'
  | 'sci_stomata_guard'
  | 'sci_digestive_villi'
  | 'sci_glucose_pathways'
  | 'sci_phototropism_auxin'
  | 'sci_energy_pyramid_10'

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

  // ============================================================
  // SCIENCE — PHYSICS (Questions 6–10)
  // ============================================================
  {
    id: 'sci-phy-q6-concave-mirror',
    subject: 'science',
    scienceBranch: 'physics',
    chapter: 'Ch 9: Light — Spherical Mirrors',
    sourceTag: 'CBSE 2024 Science Q36 & 2023 Q29 • 5 Marks',
    marks: 5,
    question:
      '(a) An object is placed at 15 cm in front of a concave mirror of focal length 10 cm. Find the position, nature, and magnification of the image. (b) Draw a ray diagram when an object is placed between C and F.',
    diagramId: 'sci_concave_mirror_ray',
    diagramCaption: 'Concave mirror (f = −10 cm, u = −15 cm between F and C) forming a real, inverted, magnified image beyond C at v = −30 cm.',
    answerSteps: [
      {
        label: 'Given (Sign Convention)',
        text: 'Concave mirror: u = −15 cm, f = −10 cm.',
      },
      {
        label: 'Mirror Formula',
        text: '1/f = 1/v + 1/u ⇒ 1/v = 1/f − 1/u = 1/(−10) − 1/(−15) = −1/10 + 1/15 = (−3 + 2)/30 = −1/30 ⇒ v = −30 cm.',
      },
      {
        label: 'Magnification & Nature',
        text: 'm = −v / u = −(−30) / (−15) = −2. Negative m ⇒ Real and inverted image; |m| = 2 ⇒ Magnified (2× size), formed 30 cm in front of mirror (beyond C).',
      },
    ],
    finalAnswer: 'v = −30 cm (in front of mirror), m = −2; Real, inverted, and magnified.',
    examinerTip: 'Never forget the minus sign in m = −v/u for mirrors (unlike lenses where m = +v/u).',
  },
  {
    id: 'sci-phy-q7-convex-lens',
    subject: 'science',
    scienceBranch: 'physics',
    chapter: 'Ch 9: Light — Convex Lens Numerical',
    sourceTag: 'CBSE 2025 Science Q34 & 2022 Term 2 • 5 Marks',
    marks: 5,
    question:
      'A 5 cm tall object is placed perpendicular to the principal axis of a convex lens of focal length 12 cm at a distance of 20 cm from it. Find the position, nature, and size of the image formed.',
    diagramId: 'sci_convex_lens_ray',
    diagramCaption: 'Convex lens (f = +12 cm, u = −20 cm between F₁ and 2F₁) forming real, inverted image beyond 2F₂ at v = +30 cm.',
    answerSteps: [
      {
        label: 'Given Values',
        text: 'h = +5 cm, f = +12 cm (convex lens), u = −20 cm.',
      },
      {
        label: 'Lens Formula',
        text: '1/f = 1/v − 1/u ⇒ 1/v = 1/f + 1/u = 1/12 + 1/(−20) = (5 − 3)/60 = 2/60 = 1/30 ⇒ v = +30 cm.',
      },
      {
        label: 'Image Size & Nature',
        text: 'm = v / u = 30 / (−20) = −1.5. Height h′ = m × h = −1.5 × 5 = −7.5 cm. Image is real, inverted, and 7.5 cm tall on the other side of the lens.',
      },
    ],
    finalAnswer: 'v = +30 cm, h′ = −7.5 cm; Real, inverted, and magnified.',
    examinerTip: 'Check reasonableness: u = −20 cm lies between F₁ (12 cm) and 2F₁ (24 cm), so image MUST form beyond 2F₂ (+30 cm > 24 cm).',
  },
  {
    id: 'sci-phy-q8-hypermetropia-prism',
    subject: 'science',
    scienceBranch: 'physics',
    chapter: 'Ch 10: Human Eye & Colourful World',
    sourceTag: 'CBSE 2024 Science Q35 & 2023 Q36 • 5 Marks',
    marks: 5,
    question:
      '(a) State two causes of Hypermetropia (far-sightedness) and show its correction with a ray diagram. (b) Why does white light split into seven colours through a glass prism, and which colour bends the least?',
    diagramId: 'sci_hypermetropia_prism',
    diagramCaption: 'Hypermetropia correction using a convex lens (converges rays onto retina) and dispersion VIBGYOR through a prism.',
    answerSteps: [
      {
        label: '(a) Causes of Hypermetropia',
        text: '(i) Focal length of the eye lens is too long. (ii) Eyeball has become too small. Nearby objects focus behind the retina.',
      },
      {
        label: '(a) Correction',
        text: 'Corrected using a Convex (converging) lens of suitable positive power, which converges incoming rays so they focus cleanly on the retina.',
      },
      {
        label: '(b) Dispersion in Prism',
        text: 'Different colours of white light travel at different speeds in glass and bend by different angles. Red (longest wavelength) bends the least; Violet (shortest wavelength) bends the most.',
      },
    ],
    finalAnswer: 'Corrected by Convex lens (+ power); Red bends the least and Violet bends the most.',
    examinerTip: 'Remember: Myopia = Concave lens (My-Con); Hypermetropia = Convex lens.',
  },
  {
    id: 'sci-phy-q9-series-parallel',
    subject: 'science',
    scienceBranch: 'physics',
    chapter: 'Ch 11: Electricity (Mixed Circuits)',
    sourceTag: 'CBSE 2024 Science Q30 & 2023 Q33 • 5 Marks',
    marks: 5,
    question:
      'A 4 Ω resistor is connected in series with a parallel combination of 6 Ω and 3 Ω resistors across a 12 V battery. Calculate: (a) total equivalent resistance, (b) total current in the circuit, and (c) potential difference across the 4 Ω resistor.',
    diagramId: 'sci_series_parallel_combo',
    diagramCaption: 'Mixed circuit: 4 Ω in series with (6 Ω ∥ 3 Ω) across a 12 V DC source.',
    answerSteps: [
      {
        label: '(a) Parallel Block (6 Ω ∥ 3 Ω)',
        text: '1/Rp = 1/6 + 1/3 = (1 + 2)/6 = 3/6 = 1/2 ⇒ Rp = 2 Ω.',
      },
      {
        label: '(a) Total Resistance Req',
        text: 'Req = 4 Ω + Rp = 4 + 2 = 6 Ω.',
      },
      {
        label: '(b) Total Current I',
        text: 'By Ohm’s Law: I = V / Req = 12 V / 6 Ω = 2 A.',
      },
      {
        label: '(c) Voltage across 4 Ω',
        text: 'V₄ = I × R₄ = 2 A × 4 Ω = 8 V (remaining 4 V drops across the parallel block).',
      },
    ],
    finalAnswer: 'Req = 6 Ω, Total Current I = 2 A, Potential difference across 4 Ω = 8 V.',
    examinerTip: 'Always check voltage conservation: V₄ + Vp = 8 V + 4 V = 12 V (matches battery).',
  },
  {
    id: 'sci-phy-q10-domestic-circuit',
    subject: 'science',
    scienceBranch: 'physics',
    chapter: 'Ch 12: Domestic Electric Circuits',
    sourceTag: 'CBSE 2024 Science Q29 & 2022 Term 2 • 5 Marks',
    marks: 5,
    question:
      '(a) Differentiate between overloading and short-circuiting. (b) Why are household appliances connected in parallel? (c) An electric oven of 2 kW power is operated in a 220 V domestic circuit with a 5 A current rating. What result do you expect?',
    diagramId: 'sci_domestic_circuit',
    diagramCaption: 'Domestic parallel circuit with Live (220 V), Neutral (0 V), Earth wire, and Main Fuse.',
    answerSteps: [
      {
        label: '(a) Overloading vs Short-Circuit',
        text: 'Short-circuiting occurs when live and neutral wires come into direct contact (resistance → 0, huge current). Overloading occurs when total current drawn exceeds safe wire/fuse capacity (e.g., too many appliances on one socket).',
      },
      {
        label: '(b) Why Parallel?',
        text: '(i) Every appliance gets full 220 V potential difference. (ii) Each appliance can be switched ON/OFF independently without affecting others.',
      },
      {
        label: '(c) Oven Current Calculation',
        text: 'P = 2 kW = 2000 W, V = 220 V. I = P / V = 2000 / 220 = 9.09 A. Since 9.09 A > 5 A rating, the circuit will overload and the 5 A fuse will melt/blow immediately.',
      },
    ],
    finalAnswer: 'Oven draws 9.09 A (> 5 A), causing overloading and blowing the 5 A fuse.',
    examinerTip: 'Always convert kW to Watts (2 kW = 2000 W) before computing I = P / V.',
  },

  // ============================================================
  // SCIENCE — CHEMISTRY (Questions 6–10)
  // ============================================================
  {
    id: 'sci-chem-q6-thermal-decomp',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 1: Types of Chemical Reactions',
    sourceTag: 'CBSE 2025 Science Q27 & 2023 Q22 • 5 Marks',
    marks: 5,
    question:
      'Write balanced chemical equations and state the colour/gas observations when: (a) Ferrous sulphate crystals (FeSO₄·7H₂O) are heated strongly. (b) Lead nitrate (Pb(NO₃)₂) is heated in a boiling tube. (c) Aqueous BaCl₂ is mixed with Na₂SO₄.',
    diagramId: 'sci_thermal_decomp',
    diagramCaption: 'Thermal decomposition of FeSO₄ (green → brown Fe₂O₃ + SO₂/SO₃) and Pb(NO₃)₂ (brown NO₂ fumes).',
    answerSteps: [
      {
        label: '(a) Ferrous Sulphate',
        text: '2FeSO₄(s) —(Δ)→ Fe₂O₃(s) + SO₂(g) + SO₃(g). Green crystals turn reddish-brown (Fe₂O₃) with smell of burning sulphur (SO₂, SO₃).',
      },
      {
        label: '(b) Lead Nitrate',
        text: '2Pb(NO₃)₂(s) —(Δ)→ 2PbO(s) + 4NO₂(g) + O₂(g). Brown fumes of nitrogen dioxide (NO₂) evolve, leaving yellow residue of lead oxide (PbO).',
      },
      {
        label: '(c) Double Displacement',
        text: 'BaCl₂(aq) + Na₂SO₄(aq) → BaSO₄(s)↓ + 2NaCl(aq). An insoluble white precipitate of barium sulphate (BaSO₄) is formed immediately.',
      },
    ],
    finalAnswer: 'SO₂/SO₃ (burning sulphur), NO₂ (brown fumes), and BaSO₄ (white precipitate).',
    examinerTip: 'In CBSE Chemistry, mention BOTH the balanced equation AND the colour/odour observation.',
  },
  {
    id: 'sci-chem-q7-bleaching-washing-soda',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 2: Acids, Bases & Salts (Salts)',
    sourceTag: 'CBSE 2024 Science Q27 & 2023 Q26 • 5 Marks',
    marks: 5,
    question:
      '(a) Write the chemical formula, preparation equation, and two uses of: (i) Bleaching Powder, (ii) Washing Soda. (b) Why does dry HCl gas not change the colour of dry blue litmus paper?',
    diagramId: 'sci_bleaching_washing_soda',
    diagramCaption: 'Industrial preparation of Bleaching Powder (CaOCl₂) and Washing Soda (Na₂CO₃·10H₂O).',
    answerSteps: [
      {
        label: '(a)(i) Bleaching Powder (CaOCl₂)',
        text: 'Prepared by passing Cl₂ over dry slaked lime: Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O. Uses: (1) Disinfecting drinking water, (2) Bleaching cotton/linen in textiles.',
      },
      {
        label: '(a)(ii) Washing Soda (Na₂CO₃·10H₂O)',
        text: 'Prepared by recrystallisation of sodium carbonate: Na₂CO₃ + 10H₂O → Na₂CO₃·10H₂O. Uses: (1) Removing permanent hardness of water, (2) Glass, soap, and paper industries.',
      },
      {
        label: '(b) Dry HCl vs Dry Litmus',
        text: 'HCl gas produces H⁺ (or H₃O⁺) ions only in the presence of water. In dry state, no H⁺ ions are released, so litmus colour does not change.',
      },
    ],
    finalAnswer: 'Bleaching powder = CaOCl₂; Washing soda = Na₂CO₃·10H₂O; H⁺ ions form only in water.',
    examinerTip: 'Always write "10H₂O" (water of crystallisation) in Washing Soda’s formula.',
  },
  {
    id: 'sci-chem-q8-ionic-mgcl2',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 3: Ionic Bond Formation',
    sourceTag: 'CBSE 2024 Science Q28 & 2022 Term 2 • 5 Marks',
    marks: 5,
    question:
      '(a) Show the formation of Magnesium Chloride (MgCl₂) by transfer of electrons using electron-dot structures (Atomic numbers: Mg = 12, Cl = 17). (b) Why do ionic compounds have high melting points and conduct electricity only in molten/aqueous state?',
    diagramId: 'sci_ionic_mgcl2',
    diagramCaption: 'Electron transfer from Mg (2,8,2) to two Cl atoms (2,8,7) forming Mg²⁺ and two Cl⁻ ions.',
    answerSteps: [
      {
        label: '(a) Electron Configuration',
        text: 'Mg (12): 2, 8, 2 (2 valence electrons). Cl (17): 2, 8, 7 (7 valence electrons, needs 1 electron).',
      },
      {
        label: '(a) Electron Transfer',
        text: 'Mg loses 2 electrons to form Mg²⁺ (2, 8). Two Cl atoms each gain 1 electron to form two Cl⁻ (2, 8, 8) ions ⇒ Mg²⁺ [Cl⁻]₂ (MgCl₂).',
      },
      {
        label: '(b) Melting Point & Conductivity',
        text: 'High melting point: strong electrostatic force of attraction between oppositely charged ions requires huge heat to break. Conductivity: in solid state ions are fixed; in molten/aqueous state ions are free to move and conduct current.',
      },
    ],
    finalAnswer: 'Mg → Mg²⁺ + 2e⁻; 2Cl + 2e⁻ → 2Cl⁻ ⇒ MgCl₂; free ions conduct in molten/aqueous state.',
    examinerTip: 'Show both valence shells clearly and write the charges (Mg²⁺ and 2 Cl⁻) in the final bracket.',
  },
  {
    id: 'sci-chem-q9-roasting-calcination',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 3: Metallurgy (Extraction of Metals)',
    sourceTag: 'CBSE 2024 Science Q23 & 2023 Q34 • 3 Marks',
    marks: 3,
    question:
      'Differentiate between Roasting and Calcination with one balanced chemical equation each for Zinc ores. How is the metal then obtained from Zinc oxide?',
    diagramId: 'sci_roasting_calcination',
    diagramCaption: 'Roasting (ZnS + O₂ → ZnO + SO₂) vs Calcination (ZnCO₃ → ZnO + CO₂) followed by C reduction.',
    answerSteps: [
      {
        label: 'Roasting (Sulphide Ore)',
        text: 'Heating sulphide ore strongly in the presence of excess air: 2ZnS(s) + 3O₂(g) —(Δ)→ 2ZnO(s) + 2SO₂(g).',
      },
      {
        label: 'Calcination (Carbonate Ore)',
        text: 'Heating carbonate ore strongly in limited air: ZnCO₃(s) —(Δ)→ ZnO(s) + CO₂(g).',
      },
      {
        label: 'Reduction to Metal',
        text: 'Zinc oxide is reduced by heating with carbon (coke): ZnO(s) + C(s) —(Δ)→ Zn(s) + CO(g).',
      },
    ],
    finalAnswer: 'Roasting = excess air (sulphide); Calcination = limited air (carbonate); ZnO reduced with C.',
    examinerTip: 'Remember: Roasting → Sulphide (SO₂ gas); Calcination → Carbonate (CO₂ gas).',
  },
  {
    id: 'sci-chem-q10-ethanol-homologous',
    subject: 'science',
    scienceBranch: 'chemistry',
    chapter: 'Ch 4: Carbon Compounds (Ethanol & Ethanoic Acid)',
    sourceTag: 'CBSE 2025 Science Q34(b) & 2023 Q34 • 5 Marks',
    marks: 5,
    question:
      '(a) Define homologous series and state two characteristics. (b) Write balanced equations for the reaction of Ethanol with: (i) Sodium metal, (ii) Conc. H₂SO₄ at 443 K. (c) How does Ethanoic acid react with NaHCO₃?',
    diagramId: 'sci_ethanol_reactions',
    diagramCaption: 'Ethanol reactions (with Na → H₂; with conc. H₂SO₄ at 443 K → Ethene) and Ethanoic acid + NaHCO₃ → CO₂.',
    answerSteps: [
      {
        label: '(a) Homologous Series',
        text: 'A series of organic compounds with the same functional group where successive members differ by a −CH₂− unit (14 u mass) and share similar chemical properties.',
      },
      {
        label: '(b) Ethanol Reactions',
        text: '(i) 2CH₃CH₂OH + 2Na → 2CH₃CH₂ONa + H₂(g)↑ (Sodium ethoxide + H₂). (ii) CH₃CH₂OH —(conc. H₂SO₄, 443 K)→ CH₂=CH₂ + H₂O (Ethene; dehydration).',
      },
      {
        label: '(c) Ethanoic Acid + NaHCO₃',
        text: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂(g)↑ (brisk effervescence turns lime water milky).',
      },
    ],
    finalAnswer: 'Successive members differ by −CH₂− (14 u); Ethanol dehydrates to Ethene at 443 K.',
    examinerTip: 'Write "conc. H₂SO₄, 443 K" on the arrow for dehydration of ethanol to ethene.',
  },

  // ============================================================
  // SCIENCE — BIOLOGY (Questions 6–10)
  // ============================================================
  {
    id: 'sci-bio-q6-photosynthesis-stomata',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 5: Life Processes (Photosynthesis)',
    sourceTag: 'CBSE 2024 Science Q24 & 2023 Q21 • 5 Marks',
    marks: 5,
    question:
      '(a) Write the balanced equation for photosynthesis and list the three main events occurring during the process. (b) Explain how guard cells regulate the opening and closing of stomatal pores.',
    diagramId: 'sci_stomata_guard',
    diagramCaption: 'Open vs closed stomata controlled by turgidity of bean-shaped guard cells.',
    answerSteps: [
      {
        label: '(a) Balanced Equation',
        text: '6CO₂ + 12H₂O —(Chlorophyll, Sunlight)→ C₆H₁₂O₆ + 6O₂ + 6H₂O.',
      },
      {
        label: '(a) Three Events',
        text: '(1) Absorption of light energy by chlorophyll. (2) Conversion of light energy to chemical energy and splitting of water into H₂ and O₂. (3) Reduction of CO₂ to carbohydrates.',
      },
      {
        label: '(b) Guard Cell Regulation',
        text: 'When water flows into guard cells, they swell (become turgid) and the stomatal pore opens. When guard cells lose water, they shrink (become flaccid) and the pore closes.',
      },
    ],
    finalAnswer: 'Guard cells swell (water in) → pore opens; guard cells shrink (water out) → pore closes.',
    examinerTip: 'In desert plants, stomata open at night to take up CO₂ and reduce water loss.',
  },
  {
    id: 'sci-bio-q7-human-digestion',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 5: Life Processes (Human Digestion)',
    sourceTag: 'CBSE 2024 Science Q30 & 2022 Term 2 • 5 Marks',
    marks: 5,
    question:
      '(a) State the role of HCl, Pepsin, and Mucus in the human stomach. (b) How does bile juice help in digestion of fats even though it has no enzymes? (c) State the function of villi in the small intestine.',
    diagramId: 'sci_digestive_villi',
    diagramCaption: 'Stomach glands (HCl, Pepsin, Mucus), Bile emulsification of fat globules, and absorptive Villi.',
    answerSteps: [
      {
        label: '(a) Stomach Secretions',
        text: 'HCl: kills bacteria and creates acidic medium for pepsin. Pepsin: digests proteins into peptones. Mucus: protects inner stomach lining from HCl.',
      },
      {
        label: '(b) Bile Juice',
        text: 'Bile makes acidic food alkaline for pancreatic enzymes and emulsifies large fat globules into smaller droplets, increasing surface area for lipase action.',
      },
      {
        label: '(c) Villi',
        text: 'Finger-like projections in the small intestine that vastly increase surface area for rapid absorption of digested food into blood capillaries.',
      },
    ],
    finalAnswer: 'HCl activates pepsin; Bile emulsifies fats; Villi maximise nutrient absorption.',
    examinerTip: 'Use the keyword "emulsification" for bile juice and "surface area" for villi.',
  },
  {
    id: 'sci-bio-q8-glucose-pathways',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 5: Life Processes (Respiration)',
    sourceTag: 'CBSE 2025 Science Q29 & 2023 Q28 • 5 Marks',
    marks: 5,
    question:
      'Draw a flow chart showing the three pathways of breakdown of glucose in living organisms. Why do muscle cramps occur during sudden vigorous exercise?',
    diagramId: 'sci_glucose_pathways',
    diagramCaption: 'Glucose (6C) → Pyruvate (3C) branching into Yeast (Ethanol+CO₂), Muscle (Lactic acid), and Mitochondria (CO₂+H₂O).',
    answerSteps: [
      {
        label: 'Common Step (Cytoplasm)',
        text: 'Glucose (6-carbon) breaks down into Pyruvate (3-carbon) + Energy in the cytoplasm of all cells.',
      },
      {
        label: 'Three Pathways of Pyruvate',
        text: '(1) Absence of O₂ (Yeast): Ethanol + CO₂ + Energy (2 ATP). (2) Lack of O₂ (Muscle cells): Lactic acid + Energy. (3) Presence of O₂ (Mitochondria): CO₂ + H₂O + Energy (38 ATP).',
      },
      {
        label: 'Muscle Cramps',
        text: 'During vigorous exercise, oxygen demand exceeds supply; muscle cells respire anaerobically, producing lactic acid whose build-up causes cramps.',
      },
    ],
    finalAnswer: 'Yeast → Ethanol + CO₂; Muscle (lack of O₂) → Lactic acid (cramps); Mitochondria → CO₂ + H₂O.',
    examinerTip: 'Write the number of carbons: Glucose (6C) → Pyruvate (3C) → Ethanol (2C) / Lactic acid (3C).',
  },
  {
    id: 'sci-bio-q9-hormones-tropism',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 6: Control & Coordination (Hormones)',
    sourceTag: 'CBSE 2024 Science Q25 & 2023 Q31 • 5 Marks',
    marks: 5,
    question:
      '(a) How does Auxin promote phototropism (bending of a plant shoot towards light)? (b) Name the endocrine gland and one function each for: (i) Insulin, (ii) Adrenaline, (iii) Thyroxine.',
    diagramId: 'sci_phototropism_auxin',
    diagramCaption: 'Auxin diffusing to the shaded side of shoot tip, causing faster cell elongation and bending toward light.',
    answerSteps: [
      {
        label: '(a) Auxin & Phototropism',
        text: 'When light falls from one side, Auxin diffuses towards the shaded side of the shoot. Higher auxin stimulates cells on the shaded side to grow longer, bending the stem towards light.',
      },
      {
        label: '(b)(i) Insulin',
        text: 'Gland: Pancreas. Function: Regulates blood sugar level (deficiency causes diabetes).',
      },
      {
        label: '(b)(ii) & (iii) Adrenaline & Thyroxine',
        text: 'Adrenaline (Adrenal gland): prepares body for emergency ("fight or flight": faster heartbeat & breathing). Thyroxine (Thyroid gland): regulates carbohydrate, protein, and fat metabolism (needs Iodine).',
      },
    ],
    finalAnswer: 'Auxin elongates shaded-side cells; Insulin (Pancreas), Adrenaline (Adrenal), Thyroxine (Thyroid).',
    examinerTip: 'Always specify "shaded side" for auxin accumulation—it is the key marking point.',
  },
  {
    id: 'sci-bio-q10-ecosystem-10percent',
    subject: 'science',
    scienceBranch: 'biology',
    chapter: 'Ch 13: Our Environment (Energy Flow & Ozone)',
    sourceTag: 'CBSE 2025 Science Q24 & 2023 Q24 • 5 Marks',
    marks: 5,
    question:
      '(a) State the 10% Law of energy flow. If 20,000 J of solar energy falls on green plants (which capture 1%), how much energy reaches the Lion in: Grass → Deer → Lion? (b) What is biological magnification? (c) How are CFCs linked to ozone depletion?',
    diagramId: 'sci_energy_pyramid_10',
    diagramCaption: 'Trophic pyramid: Solar (20,000 J) → Grass (200 J, 1%) → Deer (20 J, 10%) → Lion (2 J, 10%).',
    answerSteps: [
      {
        label: '(a) 10% Law & Calculation',
        text: 'Only 10% of energy at one trophic level is transferred to the next. Plants capture 1% of 20,000 J = 200 J. Deer gets 10% of 200 J = 20 J. Lion gets 10% of 20 J = 2 J.',
      },
      {
        label: '(b) Biological Magnification',
        text: 'Progressive increase in concentration of non-biodegradable toxic chemicals (like DDT) at each successive trophic level—highest in top carnivores/humans.',
      },
      {
        label: '(c) Ozone Depletion',
        text: 'Chlorofluorocarbons (CFCs) from refrigerants/aerosols break down stratospheric ozone (O₃), thinning the shield that blocks harmful UV radiation.',
      },
    ],
    finalAnswer: 'Grass = 200 J, Deer = 20 J, Lion = 2 J; CFCs deplete the stratospheric O₃ layer.',
    examinerTip: 'Watch the 1% solar capture trap! Plants capture 1% of sunlight, then 10% applies from Grass → Deer → Lion.',
  },
]
