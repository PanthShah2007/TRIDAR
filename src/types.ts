export interface ProjectMeta {
  name: string;
  tagline: string;
  edition: string;
  org: string;
  location: string;
  category: string;
  linkedin: string;
  github: string;
  email: string;
}

export interface HeroSpec {
  label: string;
  value: string;
  detail: string;
}

export interface ComponentSpec {
  k: string;
  v: string;
}

export interface HardwareComponent {
  id: string;
  category: 'Airframe & Power' | 'Sensors' | 'Compute & Control' | string;
  name: string;
  subtitle: string;
  image: string;
  role: string;
  cost: string;
  supplier: string;
  avoid?: string;
  specs: ComponentSpec[];
}

export interface VariantRule {
  item: string;
  correct: string;
  avoid: string;
}

export interface DemoVideo {
  id: string;
  youtubeId: string;
  title: string;
  source: string;
  summary: string;
}

export interface NhaiContext {
  title: string;
  summary: string;
  gap: string;
  highlights: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface MarketStat {
  n?: number;
  dec?: number;
  pre?: string;
  suf?: string;
  text?: string;
  l: string;
  d: string;
}

export interface CompareTable {
  cols: string[];
  rows: string[][];
}

export interface RoadmapPhase {
  m: string;
  t: string;
  d: string;
}

export interface BudgetGroup {
  n: string;
  short: string;
  v: number;
  c: string;
}

export interface PurchaseItem {
  id: number;
  item: string;
  phase: 'Phase 1' | 'Phase 3' | 'Phase 4';
  orderBy: string;
  qty: number;
  unit: number;
  total: number;
  supplier: string;
  leadTime: string;
  notes: string;
}

export interface CostCut {
  saving: string;
  amount: number;
  how: string;
}

export interface BudgetData {
  total: number;
  planned: number;
  buffer: number;
  phase1: number;
  phase3: number;
  totalSaved: number;
  groups: BudgetGroup[];
  purchaseSchedule: PurchaseItem[];
  costCuts: CostCut[];
}

export interface FusionStep {
  step: string;
  title: string;
  command: string;
  result: string;
  plain: string;
  verified: string;
}

export interface TestLadderStep {
  n: number;
  title: string;
  check: string;
}

export interface FaultDef {
  id: string;
  label: string;
  size: string;
  sensor: string;
}

export interface TeamMember {
  role: string;
  name: string;
  id: string;
  d: string;
  links?: boolean;
}

export interface Mentors {
  faculty: string;
  advisors: string;
}

export interface ProjectData {
  meta: ProjectMeta;
  heroSpecs: HeroSpec[];
  components: HardwareComponent[];
  variantRules: VariantRule[];
  demoVideos: DemoVideo[];
  nhaiContext: NhaiContext;
  faq: FaqItem[];
  stats: MarketStat[];
  compare: CompareTable;
  roadmap: RoadmapPhase[];
  budget: BudgetData;
  fusionSteps: FusionStep[];
  testLadder: TestLadderStep[];
  faults: FaultDef[];
  team: TeamMember[];
  mentors: Mentors;
}

export interface TelemetrySample {
  t: number;
  alt: number;
  sats: number;
  pps: string;
  thermalC: number;
  lidarPps: number;
  driftPpb: number;
  simulated?: boolean;
}

export interface QuoteResult {
  perLow: number;
  perHigh: number;
  perEst: number;
  perTrad: number;
  totalEst: number;
  totalTrad: number;
  savingPct: number;
  turnaroundDays: number;
  count: number;
}

export interface InquiryEntry {
  id: string;
  ts: string;
  name: string;
  email: string;
  org: string;
  topic: string;
  message: string;
}
