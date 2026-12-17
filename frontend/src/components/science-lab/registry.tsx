import type { ReactNode } from 'react'
import type { Language } from '../../api/client'
import type { VisualSpec } from '../../types/visualSpec'
import { BalancingEquationsVisual } from './chemistry/BalancingEquationsVisual'
import { TypesOfReactionsVisual } from './chemistry/TypesOfReactionsVisual'
import { PhScaleIndicatorsVisual } from './chemistry/PhScaleIndicatorsVisual'
import { ReactivityDisplacementVisual } from './chemistry/ReactivityDisplacementVisual'
import { IonicBondVisual } from './chemistry/IonicBondVisual'
import { CovalentBondVisual } from './chemistry/CovalentBondVisual'
import { HydrocarbonsVisual } from './chemistry/HydrocarbonsVisual'
import { SoapsMicelleVisual } from './chemistry/SoapsMicelleVisual'
import { PhotosynthesisStomataVisual } from './biology/PhotosynthesisStomataVisual'
import { HumanDigestionVisual } from './biology/HumanDigestionVisual'
import { HeartDoubleCirculationVisual } from './biology/HeartDoubleCirculationVisual'
import { NeuronReflexArcVisual } from './biology/NeuronReflexArcVisual'
import { HormonesGlandsVisual } from './biology/HormonesGlandsVisual'
import { FlowerPollinationVisual } from './biology/FlowerPollinationVisual'
import { MendelCrossesVisual } from './biology/MendelCrossesVisual'
import { DominantRecessiveVisual } from './biology/DominantRecessiveVisual'
import { SexDeterminationVisual } from './biology/SexDeterminationVisual'
import { FoodChainsWebsVisual } from './biology/FoodChainsWebsVisual'
import { EnergyFlowPyramidVisual } from './biology/EnergyFlowPyramidVisual'
import { MirrorTermsVisual } from './physics/MirrorTermsVisual'
import { MirrorImageFormationVisual } from './physics/MirrorImageFormationVisual'
import { MirrorFormulaVisual } from './physics/MirrorFormulaVisual'
import { RefractionSlabVisual } from './physics/RefractionSlabVisual'
import { LensImageFormationVisual } from './physics/LensImageFormationVisual'
import { LensFormulaPowerVisual } from './physics/LensFormulaPowerVisual'
import { EyeStructureVisual } from './physics/EyeStructureVisual'
import { EyeDefectsCorrectionVisual } from './physics/EyeDefectsCorrectionVisual'
import { PrismDispersionVisual } from './physics/PrismDispersionVisual'
import { CurrentPdSymbolsVisual } from './physics/CurrentPdSymbolsVisual'
import { OhmsLawViGraphVisual } from './physics/OhmsLawViGraphVisual'
import { SeriesParallelVisual } from './physics/SeriesParallelVisual'
import { MagnetFieldLinesVisual } from './physics/MagnetFieldLinesVisual'
import { WireLoopSolenoidVisual } from './physics/WireLoopSolenoidVisual'
import { FlemingsLeftHandVisual } from './physics/FlemingsLeftHandVisual'

export interface VisualRenderProps {
  spec: VisualSpec
  params: Record<string, number>
  selectedPartId: string | null
  highlightedPartIds: string[]
  lang: Language
  stepMode: boolean
  onSelectPart: (partId: string) => void
  onParamChange?: (paramId: string, value: number) => void
}

export type VisualRenderer = (props: VisualRenderProps) => ReactNode

const RENDERER_REGISTRY = new Map<string, VisualRenderer>()

export function registerVisualRenderer(visualId: string, renderer: VisualRenderer): void {
  RENDERER_REGISTRY.set(visualId, renderer)
}

export function getVisualRenderer(visualId: string): VisualRenderer | undefined {
  return RENDERER_REGISTRY.get(visualId)
}

export function listRegisteredVisualIds(): string[] {
  return Array.from(RENDERER_REGISTRY.keys())
}

// Batch 1: CBSE Class 10 Chemistry ★ Priority Visuals (Chapters 1-4)
registerVisualRenderer('ch1-balancing-equations', (props) => <BalancingEquationsVisual {...props} />)
registerVisualRenderer('ch1-types-of-reactions', (props) => <TypesOfReactionsVisual {...props} />)
registerVisualRenderer('ch2-ph-scale-indicators', (props) => <PhScaleIndicatorsVisual {...props} />)
registerVisualRenderer('ch3-reactivity-displacement', (props) => <ReactivityDisplacementVisual {...props} />)
registerVisualRenderer('ch3-ionic-bond-formation', (props) => <IonicBondVisual {...props} />)
registerVisualRenderer('ch4-covalent-bonds', (props) => <CovalentBondVisual {...props} />)
registerVisualRenderer('ch4-hydrocarbons-homologous', (props) => <HydrocarbonsVisual {...props} />)
registerVisualRenderer('ch4-soaps-detergents', (props) => <SoapsMicelleVisual {...props} />)

// Batch 2: CBSE Class 10 Biology & Environment ★ Priority Visuals (Chapters 5-8, 13)
registerVisualRenderer('ch5-photosynthesis-stomata', (props) => <PhotosynthesisStomataVisual {...props} />)
registerVisualRenderer('ch5-human-digestion', (props) => <HumanDigestionVisual {...props} />)
registerVisualRenderer('ch5-heart-double-circulation', (props) => <HeartDoubleCirculationVisual {...props} />)
registerVisualRenderer('ch6-neuron-reflex-arc', (props) => <NeuronReflexArcVisual {...props} />)
registerVisualRenderer('ch6-hormones-glands', (props) => <HormonesGlandsVisual {...props} />)
registerVisualRenderer('ch7-flower-pollination', (props) => <FlowerPollinationVisual {...props} />)
registerVisualRenderer('ch8-mendel-crosses', (props) => <MendelCrossesVisual {...props} />)
registerVisualRenderer('ch8-dominant-recessive', (props) => <DominantRecessiveVisual {...props} />)
registerVisualRenderer('ch8-sex-determination', (props) => <SexDeterminationVisual {...props} />)
registerVisualRenderer('ch13-food-chains-webs', (props) => <FoodChainsWebsVisual {...props} />)
registerVisualRenderer('ch13-energy-flow-pyramids', (props) => <EnergyFlowPyramidVisual {...props} />)

// Batch 3: CBSE Class 10 Physics ★ Priority Visuals (Chapters 9-12)
registerVisualRenderer('ch9-mirror-terms', (props) => <MirrorTermsVisual {...props} />)
registerVisualRenderer('ch9-mirror-image-formation', (props) => <MirrorImageFormationVisual {...props} />)
registerVisualRenderer('ch9-mirror-formula', (props) => <MirrorFormulaVisual {...props} />)
registerVisualRenderer('ch9-refraction-glass-slab', (props) => <RefractionSlabVisual {...props} />)
registerVisualRenderer('ch9-lens-image-formation', (props) => <LensImageFormationVisual {...props} />)
registerVisualRenderer('ch9-lens-formula-power', (props) => <LensFormulaPowerVisual {...props} />)
registerVisualRenderer('ch10-eye-structure', (props) => <EyeStructureVisual {...props} />)
registerVisualRenderer('ch10-eye-defects-correction', (props) => <EyeDefectsCorrectionVisual {...props} />)
registerVisualRenderer('ch10-prism-dispersion', (props) => <PrismDispersionVisual {...props} />)
registerVisualRenderer('ch11-current-pd-symbols', (props) => <CurrentPdSymbolsVisual {...props} />)
registerVisualRenderer('ch11-ohms-law-vi-graph', (props) => <OhmsLawViGraphVisual {...props} />)
registerVisualRenderer('ch11-series-parallel', (props) => <SeriesParallelVisual {...props} />)
registerVisualRenderer('ch12-magnet-field-lines', (props) => <MagnetFieldLinesVisual {...props} />)
registerVisualRenderer('ch12-wire-loop-solenoid', (props) => <WireLoopSolenoidVisual {...props} />)
registerVisualRenderer('ch12-flemings-left-hand', (props) => <FlemingsLeftHandVisual {...props} />)
