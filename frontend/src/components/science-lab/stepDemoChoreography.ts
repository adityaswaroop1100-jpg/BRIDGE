/**
 * Step-by-step visual demonstration choreography for all 34 CBSE Class 10 Science Lab visuals.
 * When a user clicks Play, Next, or Prev in StepPlayer, these parameter states drive the live SVG!
 */

export const STEP_DEMO_PARAMS: Record<string, Record<string, number>[]> = {
  // Chemistry (Ch 1-4)
  'ch1-balancing-equations': [
    { reaction_idx: 0, c1: 1, c2: 1, c3: 1, c4: 1 },
    { reaction_idx: 0, c1: 2, c2: 1, c3: 1, c4: 1 },
    { reaction_idx: 0, c1: 2, c2: 1, c3: 2, c4: 1 },
  ],
  'ch1-types-of-reactions': [
    { reaction_type: 2, progress: 10 },
    { reaction_type: 2, progress: 100 },
  ],
  'ch2-ph-scale-indicators': [
    { ph_value: 7.0 },
    { ph_value: 2.0 },
  ],
  'ch3-reactivity-displacement': [
    { metal_idx: 3, salt_idx: 1 }, // Cu in FeSO4 -> No Reaction
    { metal_idx: 2, salt_idx: 2 }, // Fe in CuSO4 -> Displacement!
  ],
  'ch3-ionic-bond-formation': [
    { compound_idx: 0, transfer_step: 0 },
    { compound_idx: 0, transfer_step: 2 },
  ],
  'ch4-covalent-bonds': [
    { molecule_idx: 0 }, // H2 single bond
    { molecule_idx: 2 }, // N2 triple bond
  ],
  'ch4-hydrocarbons-homologous': [
    { series_idx: 0, carbon_count: 2 }, // Ethane (saturated)
    { series_idx: 1, carbon_count: 3 }, // Propene (unsaturated, +CH2)
  ],
  'ch4-soaps-detergents': [
    { micelle_stage: 2, hard_water: 0 }, // Micelle lifted in soft water
    { micelle_stage: 1, hard_water: 1 }, // Hard water scum
  ],

  // Biology & Environment (Ch 5-8, 13)
  'ch5-photosynthesis-stomata': [
    { sunlight: 80, stomata_open: 0 }, // Closed first
    { sunlight: 100, stomata_open: 1 }, // Open + Full sunlight!
  ],
  'ch5-human-digestion': [
    { organ_idx: 1 }, // Stomach
    { organ_idx: 2 }, // Small Intestine
  ],
  'ch5-heart-double-circulation': [
    { circuit_mode: 1 }, // Pulmonary loop
    { circuit_mode: 2 }, // Systemic loop
  ],
  'ch6-neuron-reflex-arc': [
    { arc_step: 1 }, // Sensory neuron
    { arc_step: 4 }, // Hand pulls back!
  ],
  'ch6-hormones-glands': [
    { gland_idx: 1 }, // Thyroid
    { gland_idx: 2 }, // Pancreas (Insulin)
  ],
  'ch7-flower-pollination': [
    { fert_stage: 1 }, // Pollination
    { fert_stage: 3 }, // Seed & Fruit
  ],
  'ch8-mendel-crosses': [
    { p1_type: 0, p2_type: 2 }, // TT x tt -> 100% Tall
    { p1_type: 1, p2_type: 1 }, // Tt x Tt -> 3:1
  ],
  'ch8-dominant-recessive': [
    { allele1: 1, allele2: 0 }, // Tt -> Tall
    { allele1: 0, allele2: 0 }, // tt -> Dwarf
  ],
  'ch8-sex-determination': [
    { sperm_type: 0 }, // X -> XX Girl
    { sperm_type: 1 }, // Y -> XY Boy
  ],
  'ch13-food-chains-webs': [
    { remove_frogs: 0 }, // Balanced
    { remove_frogs: 1 }, // Frogs removed ripple!
  ],
  'ch13-energy-flow-pyramids': [
    { producer_energy: 10000 },
    { producer_energy: 20000 },
  ],

  // Physics (Ch 9-12)
  'ch9-mirror-terms': [
    { mirror_type: 0 }, // Concave
    { mirror_type: 1 }, // Convex
  ],
  'ch9-mirror-image-formation': [
    { mirror_type: 0, object_u: 30 }, // At C
    { mirror_type: 0, object_u: 10 }, // Inside F (Virtual & Magnified)
  ],
  'ch9-mirror-formula': [
    { mirror_type: 0, f_mag: 15, u_mag: 30 },
    { mirror_type: 0, f_mag: 15, u_mag: 10 },
  ],
  'ch9-refraction-glass-slab': [
    { angle_i: 30, refractive_n: 1.5 },
    { angle_i: 60, refractive_n: 1.5 },
  ],
  'ch9-lens-image-formation': [
    { lens_type: 0, object_u: 30 }, // At 2F1
    { lens_type: 0, object_u: 10 }, // Magnifying glass
  ],
  'ch9-lens-formula-power': [
    { lens_type: 0, f_mag: 20, u_mag: 40 },
    { lens_type: 1, f_mag: 20, u_mag: 40 },
  ],
  'ch10-eye-structure': [
    { light_level: 1 }, // Bright (Small pupil)
    { light_level: 0 }, // Dim (Wide pupil)
  ],
  'ch10-eye-defects-correction': [
    { defect_type: 0, lens_on: 0 }, // Uncorrected Myopia
    { defect_type: 0, lens_on: 1 }, // Corrected!
  ],
  'ch10-prism-dispersion': [
    { recombine: 0 }, // Dispersion VIBGYOR
    { recombine: 1 }, // Recombine White Light
  ],
  'ch11-current-pd-symbols': [
    { switch_closed: 0, voltage: 6 }, // Open
    { switch_closed: 1, voltage: 10 }, // Closed & Bright!
  ],
  'ch11-ohms-law-vi-graph': [
    { voltage: 4, resistance: 4 },
    { voltage: 10, resistance: 4 },
  ],
  'ch11-series-parallel': [
    { mode: 0, r1: 4, r2: 4 }, // Series 8 ohm
    { mode: 1, r1: 4, r2: 4 }, // Parallel 2 ohm
  ],
  'ch12-magnet-field-lines': [
    { flip_poles: 0 },
    { flip_poles: 1 },
  ],
  'ch12-wire-loop-solenoid': [
    { shape_idx: 0, reverse_current: 0 },
    { shape_idx: 2, reverse_current: 0 },
  ],
  'ch12-flemings-left-hand': [
    { field_dir: 0, current_dir: 0 }, // Force DOWN
    { field_dir: 1, current_dir: 0 }, // Force UP
  ],
}
