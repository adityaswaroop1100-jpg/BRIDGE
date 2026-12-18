export type ScienceLabBranch = 'chemistry' | 'biology' | 'physics'

export interface TopicStudyNote {
  branch: ScienceLabBranch
  keyFormula: string
  keyPoints: string[]
  commonMistake: string
  realLifeExample: string
}

export const CHAPTER_BRANCH: Record<string, ScienceLabBranch> = {
  CH01: 'chemistry',
  CH02: 'chemistry',
  CH03: 'chemistry',
  CH04: 'chemistry',
  CH05: 'biology',
  CH06: 'biology',
  CH07: 'biology',
  CH08: 'biology',
  CH09: 'physics',
  CH10: 'physics',
  CH11: 'physics',
  CH12: 'physics',
  CH13: 'biology',
}

export const TOPIC_STUDY_NOTES: Record<string, TopicStudyNote> = {
  // ---------------- CHEMISTRY (Ch 1–4) ----------------
  'ch1-balancing-equations': {
    branch: 'chemistry',
    keyFormula: 'Total atoms of each element (Reactants) = Total atoms (Products)',
    keyPoints: [
      'Follows the Law of Conservation of Mass: atoms are rearranged, never created or destroyed.',
      'Only adjust whole-number coefficients in front of formulas—never alter chemical subscripts.',
      'Balance metals first, then non-metals, and balance Hydrogen and Oxygen last.',
    ],
    commonMistake: 'Changing H₂O to H₂O₂ to balance Oxygen—this creates a completely different chemical (hydrogen peroxide).',
    realLifeExample: 'Burning LPG (butane) in a kitchen stove converts fuel + O₂ into exact conserved masses of CO₂ + H₂O.',
  },
  'ch1-types-of-reactions': {
    branch: 'chemistry',
    keyFormula: 'A + B → AB (Combination) | AB → A + B (Decomp.) | A + BC → AC + B (Displacement)',
    keyPoints: [
      'Combination forms one product (usually exothermic); Decomposition splits one reactant using heat, light, or electricity.',
      'Displacement: a more reactive element kicks out a less reactive one from its salt solution.',
      'Double Displacement exchanges ions between two aqueous salts, often forming an insoluble precipitate.',
    ],
    commonMistake: 'Confusing thermal decomposition (heat required, endothermic) with combustion (exothermic).',
    realLifeExample: 'Whitewashing walls uses combination: CaO + H₂O → Ca(OH)₂, which then reacts with CO₂ to form shiny CaCO₃.',
  },
  'ch2-ph-scale-indicators': {
    branch: 'chemistry',
    keyFormula: 'pH < 7 (Acidic, high H⁺) | pH = 7 (Neutral) | pH > 7 (Basic, high OH⁻)',
    keyPoints: [
      'Every 1-unit drop in pH means 10× higher H⁺ ion concentration.',
      'Blue litmus turns red in acids; red litmus turns blue in bases; phenolphthalein turns pink in bases.',
      'Tooth enamel corrodes below pH 5.5; antacids (Mg(OH)₂) neutralise excess stomach HCl.',
    ],
    commonMistake: 'Thinking a higher pH number (like 6) means a stronger acid—actually pH 1 is much more acidic than pH 6.',
    realLifeExample: 'Rubbing mild baking soda (basic) on a bee sting neutralises the injected methanoic acid.',
  },
  'ch3-reactivity-displacement': {
    branch: 'chemistry',
    keyFormula: 'K > Na > Ca > Mg > Al > Zn > Fe > Pb > [H] > Cu > Hg > Ag > Au',
    keyPoints: [
      'A metal higher in the reactivity series displaces a lower metal from its aqueous salt solution.',
      'Iron nail in blue CuSO₄ turns solution pale green (FeSO₄) and coats nail with reddish-brown Cu.',
      'Metals below Hydrogen (Cu, Ag, Au) cannot displace H₂ gas from dilute acids.',
    ],
    commonMistake: 'Predicting that Copper will displace Iron from FeSO₄—Copper is less reactive, so NO reaction occurs.',
    realLifeExample: 'Thermite welding uses reactive Aluminium to displace molten Iron from Fe₂O₃ to join railway tracks.',
  },
  'ch3-ionic-bond-formation': {
    branch: 'chemistry',
    keyFormula: 'Metal (loses e⁻ → Cation⁺) + Non-metal (gains e⁻ → Anion⁻) → Ionic Compound',
    keyPoints: [
      'Formed by complete transfer of valence electrons to achieve stable noble-gas octets.',
      'Strong electrostatic attraction gives ionic compounds high melting and boiling points.',
      'Conduct electricity only in molten state or aqueous solution (where ions are free to move), never as dry solids.',
    ],
    commonMistake: 'Saying solid NaCl conducts electricity—in solid crystals, Na⁺ and Cl⁻ ions are locked in place.',
    realLifeExample: 'Table salt (NaCl) forms hard crystalline grains with a 801 °C melting point due to ionic attraction.',
  },
  'ch4-covalent-bonds': {
    branch: 'chemistry',
    keyFormula: 'Single (H–H: 1 pair) | Double (O=O: 2 pairs) | Triple (N≡N: 3 pairs)',
    keyPoints: [
      'Carbon (atomic no. 6; 2,4) shares 4 valence electrons because gaining or losing 4e⁻ requires too much energy.',
      'Covalent compounds have strong intra-molecular bonds but weak inter-molecular forces → low melting/boiling points.',
      'Poor conductors of electricity because they form neutral molecules without free ions.',
    ],
    commonMistake: 'Writing ionic charges on CH₄ or CO₂—carbon shares electron pairs rather than transferring them.',
    realLifeExample: 'Cooking gas (methane, CH₄) and oxygen in the air (O₂) are both simple covalent molecules.',
  },
  'ch4-hydrocarbons-homologous': {
    branch: 'chemistry',
    keyFormula: 'Alkanes: CₙH₂ₙ₊₂ | Alkenes: CₙH₂ₙ | Alkynes: CₙH₂ₙ₋₂ (Diff = −CH₂− / 14 u)',
    keyPoints: [
      'Successive members of a homologous series differ by one −CH₂− group and 14 u molecular mass.',
      'Saturated hydrocarbons (alkanes) burn with a clean blue flame; unsaturated ones burn with a yellow sooty flame.',
      'Alkenes and alkynes undergo addition reactions (e.g., hydrogenation with Ni catalyst).',
    ],
    commonMistake: 'Starting alkenes or alkynes at n = 1 (methene/methyne do not exist; carbon-carbon double/triple bonds need n ≥ 2).',
    realLifeExample: 'Vegetable oil (unsaturated) is converted to solid vanaspati ghee via catalytic hydrogenation.',
  },
  'ch4-soaps-detergents': {
    branch: 'chemistry',
    keyFormula: 'Soap Micelle: Hydrophobic tail (in oil) + Hydrophilic ionic head (in water)',
    keyPoints: [
      'Soap molecules form spherical micelles trapping oily dirt at the centre so water rinses it away.',
      'Hard water contains Ca²⁺ and Mg²⁺ ions that react with soap to form insoluble curdy scum.',
      'Detergents (sulphonates) stay soluble with Ca²⁺/Mg²⁺ and lather effectively even in hard water.',
    ],
    commonMistake: 'Drawing the ionic Na⁺ head pointing inward into the oil—the hydrocarbon tail dissolves in oil while the ionic head faces water.',
    realLifeExample: 'Washing oily dishes with water alone fails because oil is non-polar; soap micelles bridge oil and water.',
  },

  // ---------------- BIOLOGY (Ch 5–8, 13) ----------------
  'ch5-photosynthesis-stomata': {
    branch: 'biology',
    keyFormula: '6CO₂ + 12H₂O —(Sunlight, Chlorophyll)→ C₆H₁₂O₆ + 6O₂ + 6H₂O',
    keyPoints: [
      'Three core events: light absorption by chlorophyll, splitting of H₂O (photolysis), and reduction of CO₂ to glucose.',
      'Guard cells swell (turgid) when water enters → stomatal pore opens; lose water (flaccid) → pore closes.',
      'Stomata enable CO₂ intake for photosynthesis and water-vapour release (transpiration).',
    ],
    commonMistake: 'Thinking oxygen released comes from CO₂—oxygen gas comes from splitting water (H₂O) molecules.',
    realLifeExample: 'Desert plants (like cacti) open stomata at night to store CO₂ and keep them closed in hot daylight to save water.',
  },
  'ch5-human-digestion': {
    branch: 'biology',
    keyFormula: 'Starch —(Amylase)→ Maltose | Protein —(Pepsin/Trypsin)→ Amino acids | Fat —(Bile + Lipase)→ Fatty acids',
    keyPoints: [
      'Stomach HCl kills germs and activates pepsin; mucus shields the stomach wall from acid.',
      'Bile (from liver) has NO enzymes, yet emulsifies large fat globules into tiny droplets and makes chyme alkaline.',
      'Small intestine villi are finger-like folds rich in capillaries that maximise nutrient absorption.',
    ],
    commonMistake: 'Calling bile an enzyme—bile contains bile salts for physical emulsification, not digestive enzymes.',
    realLifeExample: 'Chewing chapati for 30 seconds tastes sweet because salivary amylase starts breaking starch into sugar right in the mouth.',
  },
  'ch5-heart-double-circulation': {
    branch: 'biology',
    keyFormula: 'Pulmonary: RV → Lungs → LA | Systemic: LV → Body → RA',
    keyPoints: [
      'Left side of the heart ALWAYS handles oxygenated blood; Right side ALWAYS handles deoxygenated blood.',
      'Pulmonary artery is the ONLY artery carrying deoxygenated blood; Pulmonary vein is the ONLY vein carrying oxygenated blood.',
      '4-chambered separation prevents mixing, giving warm-blooded mammals/birds high oxygen efficiency.',
    ],
    commonMistake: 'Saying all arteries carry oxygenated blood—the Pulmonary Artery is the key CBSE board exception.',
    realLifeExample: 'Left ventricle walls are noticeably thicker than right ventricle walls because they pump blood to the entire body, not just nearby lungs.',
  },
  'ch6-neuron-reflex-arc': {
    branch: 'biology',
    keyFormula: 'Receptor → Sensory Neuron → Spinal Cord (Relay) → Motor Neuron → Effector',
    keyPoints: [
      'Information travels as an electrical impulse along a neuron: Dendrite → Cell body → Axon → Axon terminal.',
      'Across the synaptic gap, electrical signals convert into chemical neurotransmitters to trigger the next neuron.',
      'Reflex arcs route through the spinal cord for instant protection before the brain finishes conscious thought.',
    ],
    commonMistake: 'Drawing the impulse flowing from Axon to Dendrite—neural transmission is strictly unidirectional (Dendrite → Axon).',
    realLifeExample: 'Instantly pulling your hand away from a hot kettle happens via the spinal reflex arc in milliseconds.',
  },
  'ch6-hormones-glands': {
    branch: 'biology',
    keyFormula: 'Insulin (Pancreas) | Adrenaline (Adrenal) | Thyroxine (Thyroid) | Growth Hormone (Pituitary)',
    keyPoints: [
      'Hormones are chemical messengers secreted directly into blood by ductless endocrine glands.',
      'Feedback mechanisms regulate levels (e.g., high blood sugar triggers pancreas to release insulin).',
      'Iodine is essential for thyroxine synthesis; deficiency causes goitre (swollen neck).',
    ],
    commonMistake: 'Confusing nervous control (fast, electrical, short-lived) with hormonal control (slower, chemical via blood, long-lasting).',
    realLifeExample: 'Before a race or exam, adrenaline increases heart rate and diverts blood to skeletal muscles.',
  },
  'ch7-flower-pollination': {
    branch: 'biology',
    keyFormula: 'Anther (Pollen) → Stigma → Pollen Tube → Ovule (Fertilisation) → Seed | Ovary → Fruit',
    keyPoints: [
      'Stamen (Anther + Filament) is male; Pistil/Carpel (Stigma + Style + Ovary) is female.',
      'Self-pollination occurs within the same flower/plant; cross-pollination transfers pollen between different plants.',
      'Post-fertilisation: Zygote → Embryo, Ovule → Seed, Ovary → Fruit; petals and sepals wither away.',
    ],
    commonMistake: 'Mixing up Ovary and Ovule after fertilisation—remember Ovary becomes the Fruit and Ovule becomes the Seed.',
    realLifeExample: 'Honeybees dusting pollen from one mustard flower to another perform cross-pollination.',
  },
  'ch8-mendel-crosses': {
    branch: 'biology',
    keyFormula: 'Monohybrid F₂: 3:1 (Phenotype), 1:2:1 (Genotype) | Dihybrid F₂: 9:3:3:1',
    keyPoints: [
      'In F₁ (TT × tt), all plants are tall (Tt), proving Tallness (T) is dominant over Dwarfness (t).',
      'Selfing F₁ (Tt × Tt) produces TT, Tt, Tt, tt → 3 Tall : 1 Short (Law of Segregation).',
      'Dihybrid cross (RrYy × RrYy) yields 9:3:3:1, proving traits assort independently.',
    ],
    commonMistake: 'Confusing phenotypic ratio (3:1 visible appearance) with genotypic ratio (1:2:1 genetic makeup TT:Tt:tt).',
    realLifeExample: 'Plant breeders use Mendelian crosses to combine disease resistance with high grain yield.',
  },
  'ch8-dominant-recessive': {
    branch: 'biology',
    keyFormula: 'Dominant expresses in TT & Tt | Recessive expresses ONLY in homozygous tt',
    keyPoints: [
      'A single copy of a dominant allele (T) is enough to express the dominant trait.',
      'A recessive trait (t) remains hidden in a heterozygous carrier (Tt) and appears only when both alleles are recessive (tt).',
      'Acquired traits (like muscle size or scars) do not alter germ-cell DNA and are NOT inherited.',
    ],
    commonMistake: 'Assuming dominant traits are always more common in a population—dominance is about gene expression, not frequency.',
    realLifeExample: 'Two parents with free earlobes (Ee × Ee) can have a child with attached earlobes (ee) with 25% probability.',
  },
  'ch8-sex-determination': {
    branch: 'biology',
    keyFormula: 'Mother (XX) × Father (XY) → 50% XX (Girl) : 50% XY (Boy)',
    keyPoints: [
      'Humans have 23 pairs of chromosomes: 22 pairs of autosomes + 1 pair of sex chromosomes.',
      'All ova from the mother carry an X chromosome; sperm from the father carry either X (50%) or Y (50%).',
      'Sex of the child is determined purely by chance depending on whether an X-sperm or Y-sperm fertilises the egg.',
    ],
    commonMistake: 'Blaming the mother for the child’s sex—genetically, the mother always contributes X; the father’s gamete (X or Y) determines sex.',
    realLifeExample: 'Just like flipping a fair coin, every pregnancy has an independent 50–50 chance of XX or XY.',
  },
  'ch13-food-chains-webs': {
    branch: 'biology',
    keyFormula: 'Producers (T₁) → Primary Consumers (T₂) → Secondary (T₃) → Tertiary (T₄)',
    keyPoints: [
      'Decomposers (bacteria & fungi) break down dead organic waste and recycle nutrients back to soil.',
      'Food webs interconnect multiple food chains, giving ecosystems stability if one species declines.',
      'Non-biodegradable toxins (like DDT) concentrate upward along trophic levels (Biological Magnification).',
    ],
    commonMistake: 'Thinking energy cycles back to the Sun—nutrients recycle, but energy flow is strictly UNIDIRECTIONAL.',
    realLifeExample: 'Pesticides sprayed on crops accumulate in fish and reach highest concentration in fish-eating birds and humans.',
  },
  'ch13-energy-flow-pyramids': {
    branch: 'biology',
    keyFormula: 'Solar → Plants (1% captured) → Herbivores (10%) → Carnivores (10%)',
    keyPoints: [
      'Green plants capture only about 1% of incident solar energy via photosynthesis.',
      'Lindeman’s 10% Law: only 10% of energy at one trophic level passes to the next; ~90% is lost as heat/life processes.',
      'Because usable energy drops 10× per step, food chains rarely have more than 3–4 trophic levels.',
    ],
    commonMistake: 'Applying 10% to sunlight instead of 1%—plants trap 1% of sunlight, and 10% applies between organism levels.',
    realLifeExample: 'If grass stores 1,000 J, deer receives 100 J and a tiger eating the deer receives only 10 J.',
  },

  // ---------------- PHYSICS (Ch 9–12) ----------------
  'ch9-mirror-terms': {
    branch: 'physics',
    keyFormula: 'R = 2f  (Radius of Curvature = 2 × Focal Length)',
    keyPoints: [
      'Pole (P) is the centre of the reflecting surface; Centre of Curvature (C) is the centre of the parent sphere.',
      'Concave mirrors converge parallel rays at real focus F (f < 0); Convex mirrors diverge rays from virtual focus F (f > 0).',
      'New Cartesian Sign Convention: all distances are measured from Pole P; against incident light is negative.',
    ],
    commonMistake: 'Taking f positive for a concave mirror—by Cartesian sign convention, concave mirror focal length is ALWAYS negative.',
    realLifeExample: 'Solar cookers and car headlights use concave reflectors; vehicle rear-view mirrors use convex mirrors for a wider field of view.',
  },
  'ch9-mirror-image-formation': {
    branch: 'physics',
    keyFormula: 'Concave: Real/Inverted (u > f), Virtual/Erect/Magnified (u < f) | Convex: Always Virtual/Diminished',
    keyPoints: [
      'Object at C → Real, inverted, same-size image at C (m = −1).',
      'Object between P and F of concave mirror → Virtual, erect, magnified image behind mirror (used by dentists).',
      'Convex mirror ALWAYS produces a virtual, erect, and diminished image between P and F.',
    ],
    commonMistake: 'Forgetting ray arrows—CBSE board examiners deduct 0.5–1 mark if incident and reflected ray arrows are missing.',
    realLifeExample: 'Dentists hold a concave mirror close to a tooth (within focal length f) to see an upright, magnified view.',
  },
  'ch9-mirror-formula': {
    branch: 'physics',
    keyFormula: '1/f = 1/v + 1/u   |   m = h′/h = −v/u',
    keyPoints: [
      'Object distance u is ALWAYS negative (−).',
      'Negative magnification (m < 0) means Real & Inverted; positive magnification (m > 0) means Virtual & Erect.',
      '|m| > 1 is magnified, |m| = 1 is same size, |m| < 1 is diminished.',
    ],
    commonMistake: 'Using 1/v − 1/u (lens formula) instead of 1/v + 1/u (mirror formula), or dropping the minus sign in m = −v/u.',
    realLifeExample: 'Optical engineers compute mirror focal lengths to project sharp headlight beams at infinity.',
  },
  'ch9-refraction-glass-slab': {
    branch: 'physics',
    keyFormula: 'Snell’s Law: sin i / sin r = n₂₁ = c / v  |  Emergent angle e = i',
    keyPoints: [
      'Rarer → Denser (Air → Glass): light slows down and bends TOWARDS the normal (i > r).',
      'Denser → Rarer (Glass → Air): light speeds up and bends AWAY from the normal.',
      'Emergent ray is parallel to the original incident ray (∠e = ∠i), shifted sideways by lateral displacement d.',
    ],
    commonMistake: 'Drawing the emergent ray bending further towards the normal—it must emerge parallel to the extended incident ray.',
    realLifeExample: 'A straight pencil dipped in a glass of water appears bent at the surface due to refraction.',
  },
  'ch9-lens-image-formation': {
    branch: 'physics',
    keyFormula: 'Convex (Converging): f > 0 | Concave (Diverging): f < 0',
    keyPoints: [
      'Ray through Optical Centre (O) passes straight through without any deviation.',
      'Convex lens forms a real inverted image for u > f, and a virtual magnified image when u < f (magnifying glass).',
      'Concave lens ALWAYS forms a virtual, erect, and diminished image on the same side as the object.',
    ],
    commonMistake: 'Confusing concave mirror (converging) with concave lens (diverging)—mirrors and lenses have opposite behaviours!',
    realLifeExample: 'A magnifying glass is simply a convex lens held closer than its focal length f from printed text.',
  },
  'ch9-lens-formula-power': {
    branch: 'physics',
    keyFormula: '1/f = 1/v − 1/u  |  m = +v/u  |  P = 1 / f(in metres) [Dioptre, D]',
    keyPoints: [
      'Always convert focal length f to METRES before computing Power P = 1/f (or use P = 100 / f_cm).',
      'Convex lens has positive power (+D); Concave lens has negative power (−D).',
      'For lenses in contact, net power simply adds: P = P₁ + P₂.',
    ],
    commonMistake: 'Plugging focal length in centimetres into P = 1/f—for f = 25 cm, P = 1/0.25 = +4 D (NOT 0.04 D).',
    realLifeExample: 'An optician prescription of −2.0 D specifies a concave lens of focal length −50 cm.',
  },
  'ch10-eye-structure': {
    branch: 'physics',
    keyFormula: 'Near Point = 25 cm | Far Point = ∞ | Image on Retina = Real & Inverted',
    keyPoints: [
      'Cornea does most refraction; Iris controls pupil size; Crystalline lens fine-tunes focus onto the retina.',
      'Power of Accommodation: ciliary muscles relax for distant objects (thin lens) and contract for near objects (thick lens).',
      'Optic nerve carries electrical signals from retinal rods & cones to the brain, which interprets the image upright.',
    ],
    commonMistake: 'Saying the image formed on the retina is upright—the eye lens is convex, so the retinal image is real and inverted.',
    realLifeExample: 'Stepping from bright sunlight into a dim cinema hall takes a few seconds as the iris widens the pupil.',
  },
  'ch10-eye-defects-correction': {
    branch: 'physics',
    keyFormula: 'Myopia → Concave (−D) | Hypermetropia → Convex (+D) | Presbyopia → Bifocal',
    keyPoints: [
      'Myopia (near-sighted): distant objects focus IN FRONT of retina → corrected by diverging Concave lens.',
      'Hypermetropia (far-sighted): nearby objects focus BEHIND retina → corrected by converging Convex lens.',
      'Presbyopia (ageing): ciliary muscles weaken and lens loses flexibility → corrected by bifocal lenses.',
    ],
    commonMistake: 'Swapping which lens fixes which defect—remember "My-Con" (Myopia = Concave).',
    realLifeExample: 'Students who can read their notebook clearly but see the classroom blackboard blurry have myopia.',
  },
  'ch10-prism-dispersion': {
    branch: 'physics',
    keyFormula: 'White Light → V I B G Y O R (Red bends least, Violet bends most)',
    keyPoints: [
      'Dispersion happens because different colours travel at slightly different speeds in glass (different refractive indices).',
      'Red has the longest wavelength and bends the least; Violet has the shortest wavelength and bends the most.',
      'A second inverted prism recombines the 7 colours back into white light (Newton’s experiment).',
    ],
    commonMistake: 'Saying the prism creates colours—the prism only separates colours already present inside white light.',
    realLifeExample: 'Rainbows form when millions of suspended raindrops act as tiny prisms, refracting, reflecting, and dispersing sunlight.',
  },
  'ch11-current-pd-symbols': {
    branch: 'physics',
    keyFormula: 'I = Q / t (Ampere, A)  |  V = W / Q (Volt, V)  |  1 C = 6.25 × 10¹⁸ e⁻',
    keyPoints: [
      'Conventional current flows from + to − terminal; electrons actually flow from − to + terminal.',
      'Ammeter (low resistance) is ALWAYS connected in SERIES; Voltmeter (high resistance) is ALWAYS in PARALLEL.',
      '1 Volt = 1 Joule of work done to move 1 Coulomb of charge between two points.',
    ],
    commonMistake: 'Connecting an ammeter in parallel—its near-zero resistance will short-circuit the battery.',
    realLifeExample: 'A standard 1.5 V AA cell supplies 1.5 Joules of energy to every Coulomb of charge passing through it.',
  },
  'ch11-ohms-law-vi-graph': {
    branch: 'physics',
    keyFormula: 'V = I × R  |  Slope of V–I graph = R  |  R = ρ(l / A)  [ρ in Ω·m]',
    keyPoints: [
      'At constant temperature, V ∝ I, giving a straight-line V–I graph passing through the origin.',
      'Resistance increases with length (R ∝ l) and decreases with cross-sectional area (R ∝ 1/A).',
      'Resistivity ρ depends ONLY on material and temperature—cutting a wire in half does NOT change ρ.',
    ],
    commonMistake: 'Thinking resistivity changes when wire length or thickness changes—only resistance R changes; ρ is a material constant.',
    realLifeExample: 'Nichrome alloy is used in electric irons and toasters because of its high resistivity and resistance to burning.',
  },
  'ch11-series-parallel': {
    branch: 'physics',
    keyFormula: 'Series: Rs = R₁ + R₂ (same I)  |  Parallel: 1/Rp = 1/R₁ + 1/R₂ (same V)',
    keyPoints: [
      'In Series, current I is identical everywhere and voltage splits; total resistance is larger than any single resistor.',
      'In Parallel, voltage V is identical across every branch and current splits; equivalent resistance is smaller than the smallest resistor.',
      'Domestic wiring uses parallel circuits so every appliance gets 220 V and operates independently.',
    ],
    commonMistake: 'Forgetting to invert 1/Rp at the end—if 1/Rp = 1/2, then Rp = 2 Ω (not 0.5 Ω).',
    realLifeExample: 'Festival fairy lights wired in series all go dark if one bulb fuses; home room lights in parallel stay on independently.',
  },
  'ch12-magnet-field-lines': {
    branch: 'physics',
    keyFormula: 'Outside magnet: N → S  |  Inside magnet: S → N  (Closed continuous loops)',
    keyPoints: [
      'Crowded field lines near the poles indicate a stronger magnetic field.',
      'Two magnetic field lines NEVER intersect—if they did, a compass at the intersection would point in two directions at once.',
      'Tangent to a field line at any point gives the direction of the magnetic field there.',
    ],
    commonMistake: 'Drawing field lines stopping at the South pole—magnetic field lines always form complete closed loops through the magnet.',
    realLifeExample: 'A magnetic compass needle aligns with Earth’s magnetic field lines to guide navigation.',
  },
  'ch12-wire-loop-solenoid': {
    branch: 'physics',
    keyFormula: 'Right-Hand Thumb Rule: Thumb = Current (I) → Curled Fingers = Magnetic Field (B)',
    keyPoints: [
      'Straight wire produces concentric circular field lines; field strength increases with current I and decreases with distance r.',
      'Inside a current-carrying solenoid, field lines are parallel and equidistant → a UNIFORM magnetic field.',
      'Inserting a soft iron core inside a solenoid creates a strong temporary electromagnet.',
    ],
    commonMistake: 'Using the left hand for the Thumb Rule—direction of magnetic field around a current uses the RIGHT-Hand Thumb Rule.',
    realLifeExample: 'Scrapyard cranes use powerful solenoid electromagnets to lift and drop tons of steel with a switch.',
  },
  'ch12-flemings-left-hand': {
    branch: 'physics',
    keyFormula: 'Left Hand (90° apart): Thumb = Force (F) | Forefinger = Field (B) | Middle = Current (I)',
    keyPoints: [
      'A current-carrying conductor placed perpendicular to a magnetic field experiences maximum force.',
      'Reversing EITHER current direction OR magnetic field direction reverses the direction of force.',
      'Force is zero if the current flows parallel (0° or 180°) to the magnetic field lines.',
    ],
    commonMistake: 'Using electron flow direction for the middle finger—always use CONVENTIONAL current (+ to −, opposite to electron flow).',
    realLifeExample: 'Electric fans, mixers, and EV motors all spin using the magnetic force described by Fleming’s Left-Hand Rule.',
  },
}
