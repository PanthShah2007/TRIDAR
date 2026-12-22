export interface ProjectMeta {
  name: string;
  tagline: string;
  status: string;
  edition: string;
  org: string;
  location: string;
  category: string;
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
  specs: ComponentSpec[];
}

export interface DemoVideo {
  id: string;
  youtubeId: string;
  title: string;
  source: string;
  summary: string;
}

export interface MissionContext {
  title: string;
  summary: string;
  gap: string;
  highlights: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface CompareTable {
  cols: string[];
  rows: string[][];
}

export interface RoadmapPhase {
  phase: string;
  status: 'Completed' | 'In progress' | 'Planned';
  title: string;
  description: string;
  milestones: string[];
}

export interface FusionStep {
  step: string;
  title: string;
  input: string;
  method: string;
  result: string;
  plain: string;
  verified: string;
}

export interface TestLadderStep {
  n: number;
  title: string;
  check: string;
  status: 'Passed' | 'Next' | 'Planned';
}

export interface FaultDef {
  id: string;
  label: string;
  size: string;
  sensor: string;
}

export interface TeamContributor {
  name: string;
  role: string;
  discipline: string;
  focus: string;
}

export interface Mentors {
  faculty: string;
  advisors: string;
}

export interface ProjectData {
  meta: ProjectMeta;
  heroSpecs: HeroSpec[];
  components: HardwareComponent[];
  demoVideos: DemoVideo[];
  missionContext: MissionContext;
  faq: FaqItem[];
  compare: CompareTable;
  roadmap: RoadmapPhase[];
  fusionSteps: FusionStep[];
  testLadder: TestLadderStep[];
  faults: FaultDef[];
  team: TeamContributor[];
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

export interface InquiryEntry {
  id: string;
  ts: string;
  name: string;
  email: string;
  org: string;
  topic: string;
  message: string;
}
