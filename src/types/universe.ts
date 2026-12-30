export type CelestialType = 'galaxy' | 'solar_system' | 'planet' | 'moon' | 'star';

export type DiagramKind = 'architecture' | 'orbital' | 'pathway' | 'timeline';

export interface ResearchDiagram {
  id: string;
  title: string;
  kind: DiagramKind;
  caption: string;
  nodes: string[];
}

export interface ResearchReference {
  title: string;
  authors: string;
  year: number;
  venue: string;
  doiOrUrl?: string;
}

export interface CelestialNode {
  id: string;
  name: string;
  type: CelestialType;
  galaxyId: string;
  secondaryGalaxyIds?: string[];
  parentId: string | null;
  orderIndex?: number; // 1-based recommended study order within parent
  orderPath?: string;  // e.g. "1", "1.1", "1.2", "2"
  x: number;
  y: number;
  orbitRadius?: number;
  orbitAngle?: number;
  radius: number;
  color: string;
  glowColor: string;
  category: string;
  summary: string;
  deepNotes: string[];
  importance: string;
  importanceScore: number; // 1..100
  researchDate: string;
  tags: string[];
  diagrams: ResearchDiagram[];
  references: ResearchReference[];
  trending?: boolean;
  isProcedural?: boolean;
  bornAt?: number; // performance.now() timestamp for birth animation
}

export interface CelestialEdge {
  id: string;
  source: string;
  target: string;
  kind: 'orbital' | 'conceptual' | 'cross_galaxy';
  label?: string;
  strength: number; // 0.2..1.0
  bornAt?: number;
}

export interface ResearchHistoryItem {
  nodeId: string;
  name: string;
  category: string;
  type: CelestialType;
  timestamp: number;
  action: 'explored' | 'discovered' | 'linked';
}

export interface ResearchConfig {
  fieldDensity: 'curated' | 'expanded' | 'deep_field';
  ambientMotion: boolean;
  reducedMotion: boolean;
  showOrbits: boolean;
  showCrossLinks: boolean;
  showTelemetry: boolean;
  autoLinkDepth: 'focused' | 'broad';
}

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

export interface LodTelemetry {
  fps: number;
  totalNodes: number;
  visibleNodes: number;
  lodTier: 'MACRO' | 'SECTOR' | 'SYSTEM' | 'DEEP';
  scale: number;
}

export interface AddTopicInput {
  name: string;
  summary: string;
  tags: string[];
  extraLinkIds?: string[];
  galaxyIdOverride?: string;
}

export interface AddTopicResult {
  status: 'created' | 'duplicate';
  node: CelestialNode;
  newEdgesCount: number;
  matchedBy?: string;
}
