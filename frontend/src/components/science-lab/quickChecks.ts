export interface QuickCheckItem {
  question: string
  options: string[]
  correctIdx: number
  explanation: string
}

export const QUICK_CHECKS: Record<string, QuickCheckItem> = {
  'ch1-balancing-equations': {
    question: 'When balancing H₂ + O₂ → H₂O, what are you allowed to change?',
    options: ['Only coefficients in front (e.g. 2 H₂O)', 'Subscripts inside formulas (e.g. H₂O₂)', 'Remove O₂'],
    correctIdx: 0,
    explanation: 'Changing subscripts changes the chemical substance itself! Always balance using coefficients in front.',
  },
  'ch1-types-of-reactions': {
    question: 'In Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s), which reaction type occurs?',
    options: ['Combination', 'Displacement', 'Double Displacement'],
    correctIdx: 1,
    explanation: 'More reactive Iron (Fe) displaces less reactive Copper (Cu) from its salt solution.',
  },
  'ch2-ph-scale-indicators': {
    question: 'What colour does Phenolphthalein turn in a strong base (pH 12)?',
    options: ['Colourless', 'Pink', 'Red'],
    correctIdx: 1,
    explanation: 'Phenolphthalein stays colourless in acids/neutral solutions and turns bright pink in bases (pH > 8.2).',
  },
  'ch3-reactivity-displacement': {
    question: 'What happens if you dip a Copper (Cu) strip into Iron Sulphate (FeSO₄)?',
    options: ['Solution turns blue', 'No reaction occurs', 'Iron coats the copper'],
    correctIdx: 1,
    explanation: 'Copper is below Iron on the reactivity ladder, so it cannot displace Iron!',
  },
  'ch3-ionic-bond-formation': {
    question: 'How does Magnesium (2,8,2) form MgCl₂ with Chlorine (2,8,7)?',
    options: ['Shares 2 electron pairs', 'Transfers 1 electron each to 2 Cl atoms', 'Gains 2 electrons'],
    correctIdx: 1,
    explanation: 'Mg loses 2 valence electrons (forming Mg²⁺) and each Cl gains 1 electron (forming 2 Cl⁻).',
  },
  'ch4-covalent-bonds': {
    question: 'How many shared electron pairs are in a Nitrogen molecule (N≡N)?',
    options: ['1 pair', '2 pairs', '3 pairs'],
    correctIdx: 2,
    explanation: 'A triple covalent bond (≡) consists of 3 shared pairs (6 electrons total).',
  },
  'ch4-hydrocarbons-homologous': {
    question: 'Every consecutive member in a homologous series differs by:',
    options: ['–CH₃ (15 u)', '–CH₂– (14 u)', '–C₂H₂– (26 u)'],
    correctIdx: 1,
    explanation: 'Moving from CH₄ → C₂H₆ → C₃H₈ adds exactly 1 Carbon and 2 Hydrogens (–CH₂–, mass 14 u).',
  },
  'ch4-soaps-detergents': {
    question: 'In a micelle around grease, which end faces outward toward water?',
    options: ['Hydrophobic hydrocarbon tail', 'Hydrophilic ionic head', 'Grease core'],
    correctIdx: 1,
    explanation: 'Hydrophilic (water-loving) ionic heads face water while hydrophobic tails bury inside the oil droplet.',
  },
  'ch5-photosynthesis-stomata': {
    question: 'Which cells swell with water to open the stomatal pore for CO₂ entry?',
    options: ['Guard cells', 'Xylem vessels', 'Root hairs'],
    correctIdx: 0,
    explanation: 'Guard cells absorb water, become turgid, and curve open to let CO₂ in and O₂ out.',
  },
  'ch5-human-digestion': {
    question: 'Which enzyme in saliva begins digesting starch in the mouth?',
    options: ['Pepsin', 'Salivary Amylase', 'Lipase'],
    correctIdx: 1,
    explanation: 'Salivary Amylase breaks starch into maltose sugar right in the mouth.',
  },
  'ch5-heart-double-circulation': {
    question: 'Which blood vessel is the exception that carries DEOXYGENATED blood?',
    options: ['Aorta', 'Pulmonary Vein', 'Pulmonary Artery'],
    correctIdx: 2,
    explanation: 'Pulmonary Artery carries deoxygenated blood from Right Ventricle to Lungs!',
  },
  'ch6-neuron-reflex-arc': {
    question: 'In a reflex arc, which part processes the urgent signal immediately?',
    options: ['Spinal Cord (Relay Neuron)', 'Cerebellum', 'Pituitary Gland'],
    correctIdx: 0,
    explanation: 'The spinal cord routes the signal directly from sensory to motor neuron in milliseconds.',
  },
  'ch6-hormones-glands': {
    question: 'Iodine deficiency reduces Thyroxine and causes:',
    options: ['Diabetes', 'Goitre', 'Dwarfism'],
    correctIdx: 1,
    explanation: 'The thyroid gland needs iodine to make thyroxine; deficiency causes Goitre (swollen neck).',
  },
  'ch7-flower-pollination': {
    question: 'After fertilisation in a flower, what does the Ovule become?',
    options: ['Fruit', 'Seed', 'Petal'],
    correctIdx: 1,
    explanation: 'The Ovule develops into the Seed, and the Ovary swells into the Fruit.',
  },
  'ch8-mendel-crosses': {
    question: 'In a monohybrid cross Tt × Tt, what is the F2 phenotype ratio?',
    options: ['1 : 1', '3 Tall : 1 Dwarf', '2 : 1'],
    correctIdx: 1,
    explanation: 'TT, Tt, Tt are Tall (3) and tt is Dwarf (1) → 3 : 1 phenotype ratio!',
  },
  'ch8-dominant-recessive': {
    question: 'When will a recessive trait (t) actually be visible in the organism?',
    options: ['In TT', 'In Tt', 'Only in tt'],
    correctIdx: 2,
    explanation: 'A recessive trait is masked by T and only appears when both alleles are recessive (tt).',
  },
  'ch8-sex-determination': {
    question: 'Whose gamete chromosome (X or Y) determines the biological sex of a human child?',
    options: ['Mother (egg)', 'Father (sperm)', 'Both equally'],
    correctIdx: 1,
    explanation: 'All eggs carry X; father’s sperm carries either X (→ XX girl) or Y (→ XY boy).',
  },
  'ch13-food-chains-webs': {
    question: 'If all frogs are removed from a grassland chain, what happens to grasshoppers?',
    options: ['They decrease', 'They increase rapidly', 'No change'],
    correctIdx: 1,
    explanation: 'Without frogs eating them, grasshopper numbers explode and over-eat plants.',
  },
  'ch13-energy-flow-pyramids': {
    question: 'If Plants capture 10,000 J, how much energy reaches the T3 (Fox) level?',
    options: ['1,000 J', '100 J', '10 J'],
    correctIdx: 1,
    explanation: 'T1 = 10,000 J → T2 = 1,000 J → T3 = 100 J (10% passes at each step).',
  },
  'ch9-mirror-terms': {
    question: 'If Radius of Curvature R = 30 cm, what is the Focal Length f?',
    options: ['60 cm', '15 cm', '30 cm'],
    correctIdx: 1,
    explanation: 'For spherical mirrors of small aperture, f = R / 2 = 30 / 2 = 15 cm.',
  },
  'ch9-mirror-image-formation': {
    question: 'Where must you place an object in front of a Concave mirror to get a virtual, erect, magnified image?',
    options: ['Beyond C', 'At C', 'Between Pole P and Focus F'],
    correctIdx: 2,
    explanation: 'Placing the object inside Focus F forms a virtual, erect, magnified image behind the mirror (shaving mirror).',
  },
  'ch9-mirror-formula': {
    question: 'By Cartesian sign convention, object distance u is:',
    options: ['Always negative', 'Always positive', 'Positive for Convex only'],
    correctIdx: 0,
    explanation: 'The object is always placed to the left of the mirror/lens, so u is always negative.',
  },
  'ch9-refraction-glass-slab': {
    question: 'When light enters glass from air, it bends:',
    options: ['Away from the normal', 'Toward the normal', 'Straight without bending'],
    correctIdx: 1,
    explanation: 'Light slows down in denser glass, so it bends toward the normal (r < i).',
  },
  'ch9-lens-image-formation': {
    question: 'A ray passing through the Optical Centre (O) of a lens:',
    options: ['Passes through F₂', 'Goes straight without deviation', 'Reflects back'],
    correctIdx: 1,
    explanation: 'Any ray passing through Optical Centre O emerges undeviated.',
  },
  'ch9-lens-formula-power': {
    question: 'What is the Power of a Convex lens with focal length +20 cm (+0.20 m)?',
    options: ['+0.05 D', '+5.0 D', '-5.0 D'],
    correctIdx: 1,
    explanation: 'P = 1 / f(m) = 1 / 0.20 = +5.0 D.',
  },
  'ch10-eye-structure': {
    question: 'Which part of the eye adjusts the focal length of the eye lens (Accommodation)?',
    options: ['Cornea', 'Ciliary muscles', 'Optic nerve'],
    correctIdx: 1,
    explanation: 'Ciliary muscles relax or contract to make the eye lens thinner or thicker.',
  },
  'ch10-eye-defects-correction': {
    question: 'Which spectacle lens corrects Myopia (near-sightedness)?',
    options: ['Convex lens (+)', 'Concave lens (-)', 'Plane glass'],
    correctIdx: 1,
    explanation: 'A diverging Concave lens pushes the focal point back onto the Retina.',
  },
  'ch10-prism-dispersion': {
    question: 'In a glass prism spectrum (VIBGYOR), which colour bends the LEAST?',
    options: ['Violet', 'Green', 'Red'],
    correctIdx: 2,
    explanation: 'Red has the longest wavelength and highest speed in glass, so it bends the least.',
  },
  'ch11-current-pd-symbols': {
    question: 'How is an Ammeter always connected in a circuit?',
    options: ['In Parallel', 'In Series', 'Across the switch'],
    correctIdx: 1,
    explanation: 'An Ammeter measures current flowing through the wire, so it is always connected in Series.',
  },
  'ch11-ohms-law-vi-graph': {
    question: 'On a V–I graph (V on y-axis, I on x-axis), what does the slope represent?',
    options: ['Charge Q', 'Resistance R', 'Power P'],
    correctIdx: 1,
    explanation: 'By Ohm’s Law, R = V / I = slope of the V–I straight line.',
  },
  'ch11-series-parallel': {
    question: 'Two 4 Ω resistors connected in Parallel give an equivalent resistance of:',
    options: ['8 Ω', '4 Ω', '2 Ω'],
    correctIdx: 2,
    explanation: '1/Rp = 1/4 + 1/4 = 2/4 = 1/2 → Rp = 2 Ω (always smaller than the smallest resistor!).',
  },
  'ch12-magnet-field-lines': {
    question: 'Outside a bar magnet, magnetic field lines always point from:',
    options: ['South to North', 'North to South', 'East to West'],
    correctIdx: 1,
    explanation: 'Outside the magnet, field lines emerge from North and enter South (and run S → N inside).',
  },
  'ch12-wire-loop-solenoid': {
    question: 'What is the magnetic field like INSIDE a current-carrying Solenoid?',
    options: ['Zero', 'Uniform and parallel straight lines', 'Random'],
    correctIdx: 1,
    explanation: 'Inside a solenoid, field lines are parallel and equally spaced — indicating a uniform magnetic field.',
  },
  'ch12-flemings-left-hand': {
    question: 'In Fleming’s Left-Hand Rule, what does the Thumb represent?',
    options: ['Magnetic Field (B)', 'Current (I)', 'Force / Motion (F)'],
    correctIdx: 2,
    explanation: 'Remember FBI: Thumb = Force (F), Forefinger = Field (B), Middle finger = Current (I).',
  },
}
