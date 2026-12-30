import { useCallback, useEffect, useMemo, useState } from 'react';
import { buildInitialUniverse } from '../data/seedUniverse';
import type {
  AddTopicInput,
  AddTopicResult,
  CelestialEdge,
  CelestialNode,
  ResearchConfig,
  ResearchHistoryItem
} from '../types/universe';

const STORAGE_SAVED = 'astralis_saved_topics_v1';
const STORAGE_HISTORY = 'astralis_research_history_v1';
const STORAGE_CONFIG = 'astralis_research_config_v1';

function detectSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeTopicKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface AutoPlacementPreview {
  galaxy: CelestialNode;
  parent: CelestialNode;
  inferredType: Exclude<CelestialNode['type'], 'galaxy'>;
  correlatedNodes: CelestialNode[];
}

const GALAXY_DOMAIN_KEYWORDS: Record<string, string[]> = {
  'gal-physics': ['quantum', 'physics', 'gravity', 'relativity', 'black hole', 'cosmos', 'cosmology', 'particle', 'wave', 'photon', 'spacetime', 'entropy', 'field', 'optics', 'laser', 'atomic', 'nuclear'],
  'gal-ai': ['ai', 'artificial', 'neural', 'transformer', 'llm', 'machine learning', 'deep learning', 'attention', 'agent', 'inference', 'reasoning', 'alignment', 'interpretability', 'embedding', 'model', 'algorithm', 'compute'],
  'gal-neuro': ['neuro', 'brain', 'cortex', 'synapse', 'biology', 'cell', 'dna', 'rna', 'gene', 'crispr', 'protein', 'folding', 'enzyme', 'medicine', 'epigenetic', 'immune', 'memory', 'cognition', 'bio'],
  'gal-math': ['math', 'topology', 'algebra', 'geometry', 'category', 'proof', 'theorem', 'logic', 'information', 'shannon', 'probability', 'statistics', 'manifold', 'graph', 'number', 'calculus', 'entropy'],
  'gal-materials': ['material', 'superconductor', 'fusion', 'plasma', 'battery', 'energy', 'photonics', 'silicon', 'graphene', 'crystal', 'chip', 'semiconductor', 'solar', 'magnet', 'quantum material', 'nano'],
  'gal-history': ['civilization', 'history', 'civic', 'infrastructure', 'city', 'urban', 'governance', 'trade', 'economy', 'policy', 'society', 'institution', 'culture', 'network', 'law', 'empire', 'system']
};

export function analyzeTopicPlacement(
  name: string,
  summary: string,
  tags: string[],
  nodes: CelestialNode[],
  galaxyIdOverride?: string
): AutoPlacementPreview {
  const galaxies = nodes.filter((n) => n.type === 'galaxy');
  const combined = `${name} ${summary} ${tags.join(' ')}`.toLowerCase();
  const tokens = Array.from(
    new Set(
      normalizeTopicKey(combined)
        .split(' ')
        .filter((w) => w.length >= 3)
    )
  );

  // 1. Auto-select best matching galaxy
  let bestGalaxy =
    (galaxyIdOverride ? galaxies.find((g) => g.id === galaxyIdOverride) : null) ??
    galaxies[0];

  if (!galaxyIdOverride) {
    let bestGalaxyScore = -1;
    for (const g of galaxies) {
      let score = 0;
      const kwList = GALAXY_DOMAIN_KEYWORDS[g.id] ?? [];
      for (const kw of kwList) {
        if (combined.includes(kw)) score += kw.includes(' ') ? 5 : 3;
      }
      for (const gt of g.tags) {
        if (combined.includes(gt.toLowerCase())) score += 2.5;
      }
      if (score > bestGalaxyScore) {
        bestGalaxyScore = score;
        bestGalaxy = g;
      }
    }
  }

  // 2. Auto-correlate against existing curated/custom topics across all galaxies
  const scoredTopics: Array<{ node: CelestialNode; score: number }> = [];
  for (const candidate of nodes) {
    if (candidate.type === 'galaxy' || candidate.isProcedural) continue;
    let score = 0;
    const candNameNorm = normalizeTopicKey(candidate.name);
    const candTokens = new Set([
      ...candNameNorm.split(' '),
      ...candidate.tags.map((t) => t.toLowerCase())
    ]);
    for (const tok of tokens) {
      if (candTokens.has(tok)) score += 3.5;
      else if (candidate.summary.toLowerCase().includes(tok)) score += 1.1;
    }
    if (score > 0) {
      if (candidate.galaxyId !== bestGalaxy.id) score += 0.9; // reward cross-galaxy bridges
      scoredTopics.push({ node: candidate, score });
    }
  }
  scoredTopics.sort((a, b) => b.score - a.score);

  // Fallback: if no keyword overlap yet, correlate with top 2 anchor topics in the matched galaxy
  let correlatedNodes = scoredTopics.slice(0, 4).map((s) => s.node);
  if (correlatedNodes.length === 0) {
    correlatedNodes = nodes
      .filter((n) => n.galaxyId === bestGalaxy.id && !n.isProcedural && n.type !== 'galaxy')
      .sort((a, b) => b.importanceScore - a.importanceScore)
      .slice(0, 2);
  }

  // 3. Auto-select celestial tier & orbiting parent
  const strongLocalParent = scoredTopics.find(
    (s) => s.node.galaxyId === bestGalaxy.id && s.node.type === 'solar_system' && s.score >= 5
  )?.node;

  const looksLikePersonOrEvent =
    /^(dr\.|prof\.|sir )/.test(name.trim().toLowerCase()) ||
    /\b(19\d\d|20\d\d|discovery|theorem|law|effect|experiment|detection)\b/i.test(name);

  let inferredType: Exclude<CelestialNode['type'], 'galaxy'> = 'solar_system';
  let parent: CelestialNode = bestGalaxy;

  if (looksLikePersonOrEvent) {
    inferredType = 'star';
    parent = bestGalaxy;
  } else if (strongLocalParent) {
    inferredType = 'planet';
    parent = strongLocalParent;
  }

  return {
    galaxy: bestGalaxy,
    parent,
    inferredType,
    correlatedNodes
  };
}

export function useUniverseStore() {
  const [config, setConfig] = useState<ResearchConfig>(() =>
    loadJson<ResearchConfig>(STORAGE_CONFIG, {
      fieldDensity: 'expanded',
      ambientMotion: true,
      reducedMotion: detectSystemReducedMotion(),
      showOrbits: true,
      showCrossLinks: true,
      showTelemetry: true,
      autoLinkDepth: 'broad'
    })
  );

  const [customNodes, setCustomNodes] = useState<CelestialNode[]>([]);
  const [customEdges, setCustomEdges] = useState<CelestialEdge[]>([]);

  const baseUniverse = useMemo(
    () => buildInitialUniverse(config.fieldDensity),
    [config.fieldDensity]
  );

  const nodes = useMemo(
    () => [...baseUniverse.nodes, ...customNodes],
    [baseUniverse.nodes, customNodes]
  );

  const edges = useMemo(
    () => [...baseUniverse.edges, ...customEdges],
    [baseUniverse.edges, customEdges]
  );

  const nodeMap = useMemo(() => {
    const map = new Map<string, CelestialNode>();
    for (const n of nodes) map.set(n.id, n);
    return map;
  }, [nodes]);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_SAVED, ['sys-transformers', 'sys-infotheory', 'pl-qec'])
  );

  const [history, setHistory] = useState<ResearchHistoryItem[]>(() =>
    loadJson<ResearchHistoryItem[]>(STORAGE_HISTORY, [
      {
        nodeId: 'sys-reasoning',
        name: 'Test-Time Reasoning',
        category: 'Artificial Intelligence',
        type: 'solar_system',
        timestamp: Date.now() - 1000 * 60 * 38,
        action: 'explored'
      },
      {
        nodeId: 'sys-folding',
        name: 'Protein Folding & Design',
        category: 'Neuroscience & Biology',
        type: 'solar_system',
        timestamp: Date.now() - 1000 * 60 * 95,
        action: 'explored'
      }
    ])
  );

  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(history.slice(0, 40)));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG, JSON.stringify(config));
    } catch {
      // ignore storage quota errors
    }
  }, [config]);

  const updateConfig = useCallback((patch: Partial<ResearchConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const recordHistory = useCallback(
    (node: CelestialNode, action: ResearchHistoryItem['action'] = 'explored') => {
      setHistory((prev) => {
        const filtered = prev.filter((item) => !(item.nodeId === node.id && item.action === action));
        return [
          {
            nodeId: node.id,
            name: node.name,
            category: node.category,
            type: node.type,
            timestamp: Date.now(),
            action
          },
          ...filtered
        ].slice(0, 40);
      });
    },
    []
  );

  const toggleSaved = useCallback((nodeId: string) => {
    setSavedIds((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [nodeId, ...prev]
    );
  }, []);

  const toggleCollapse = useCallback((nodeId: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const getRelatedNodes = useCallback(
    (nodeId: string): Array<{ node: CelestialNode; edge: CelestialEdge }> => {
      const seen = new Set<string>();
      const results: Array<{ node: CelestialNode; edge: CelestialEdge }> = [];
      for (const edge of edges) {
        let otherId: string | null = null;
        if (edge.source === nodeId) otherId = edge.target;
        else if (edge.target === nodeId) otherId = edge.source;
        if (!otherId || seen.has(otherId)) continue;
        const other = nodeMap.get(otherId);
        if (!other) continue;
        seen.add(otherId);
        results.push({ node: other, edge });
      }
      return results.sort((a, b) => {
        if (a.edge.kind === 'cross_galaxy' && b.edge.kind !== 'cross_galaxy') return -1;
        if (b.edge.kind === 'cross_galaxy' && a.edge.kind !== 'cross_galaxy') return 1;
        return b.node.importanceScore - a.node.importanceScore;
      });
    },
    [edges, nodeMap]
  );

  const getChildCount = useCallback(
    (nodeId: string): number => {
      let count = 0;
      for (const n of nodes) {
        if (n.parentId === nodeId) count++;
      }
      return count;
    },
    [nodes]
  );

  /**
   * Integrates a newly researched topic into the universe with strict deduplication
   * and automatic cross-category connection discovery.
   */
  const addResearchedTopic = useCallback(
    (input: AddTopicInput): AddTopicResult => {
      const cleanName = input.name.trim();
      const normKey = normalizeTopicKey(cleanName);

      // 1. Strict deduplication check (exact normalized match or near-identical containment)
      const existing = nodes.find((n) => {
        const nk = normalizeTopicKey(n.name);
        return nk === normKey || (normKey.length >= 6 && (nk === `${normKey}s` || `${nk}s` === normKey));
      });

      const nowPerf = performance.now();

      if (existing) {
        // Instead of duplicating, merge any newly discovered connections to the existing celestial object
        const addedEdges: CelestialEdge[] = [];
        for (const targetId of input.extraLinkIds ?? []) {
          if (targetId === existing.id || !nodeMap.has(targetId)) continue;
          const alreadyLinked = edges.some(
            (e) =>
              (e.source === existing.id && e.target === targetId) ||
              (e.source === targetId && e.target === existing.id)
          );
          if (!alreadyLinked) {
            const targetNode = nodeMap.get(targetId)!;
            addedEdges.push({
              id: `e-merge-${existing.id}-${targetId}-${Date.now()}`,
              source: existing.id,
              target: targetId,
              kind: targetNode.galaxyId !== existing.galaxyId ? 'cross_galaxy' : 'conceptual',
              label: 'New Research Link',
              strength: 0.85,
              bornAt: nowPerf
            });
          }
        }
        if (addedEdges.length > 0) {
          setCustomEdges((prev) => [...prev, ...addedEdges]);
          recordHistory(existing, 'linked');
        }
        return {
          status: 'duplicate',
          node: existing,
          newEdgesCount: addedEdges.length,
          matchedBy: existing.name
        };
      }

      // 2. Auto-classify galaxy, tier, orbiting parent, and correlated topics
      const placement = analyzeTopicPlacement(
        cleanName,
        input.summary,
        input.tags,
        nodes,
        input.galaxyIdOverride
      );
      const galaxy = placement.galaxy;
      const parent = placement.parent;
      const inferredType = placement.inferredType;

      const siblings = nodes.filter((n) => n.parentId === parent.id);
      const baseOrbit =
        inferredType === 'solar_system' ? 235 + (siblings.length % 4) * 48 :
        inferredType === 'star' ? 320 + (siblings.length % 3) * 35 :
        inferredType === 'planet' ? 115 + (siblings.length % 3) * 26 :
        48 + (siblings.length % 3) * 14;
      const angle = ((siblings.length * 137.5) % 360) * (Math.PI / 180);
      const x = parent.x + Math.cos(angle) * baseOrbit;
      const y = parent.y + Math.sin(angle) * baseOrbit;

      const radius =
        inferredType === 'solar_system' ? 18 :
        inferredType === 'star' ? 11.5 :
        inferredType === 'planet' ? 10 : 6.2;

      const cleanTags = input.tags
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      const queryTokens = new Set([
        ...normKey.split(' ').filter((w) => w.length >= 3),
        ...cleanTags
      ]);

      const maxAutoLinks = config.autoLinkDepth === 'broad' ? 3 : 2;
      const autoLinkIds = placement.correlatedNodes.slice(0, maxAutoLinks).map((n) => n.id);
      const allTargetIds = Array.from(
        new Set([...(input.extraLinkIds ?? []), ...autoLinkIds])
      ).filter((id) => id !== parent.id && nodeMap.has(id));

      const secondaryGalaxyIds = Array.from(
        new Set(
          allTargetIds
            .map((id) => nodeMap.get(id)?.galaxyId)
            .filter((gid): gid is string => Boolean(gid && gid !== galaxy.id))
        )
      );

      const newId = `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const today = new Date().toISOString().slice(0, 10);

      const newOrderIndex = siblings.length + 1;
      const newOrderPath = parent.orderPath ? `${parent.orderPath}.${newOrderIndex}` : `${newOrderIndex}`;

      const newNode: CelestialNode = {
        id: newId,
        name: cleanName,
        type: inferredType,
        galaxyId: galaxy.id,
        secondaryGalaxyIds: secondaryGalaxyIds.length > 0 ? secondaryGalaxyIds : undefined,
        parentId: parent.id,
        orderIndex: newOrderIndex,
        orderPath: newOrderPath,
        x,
        y,
        orbitRadius: baseOrbit,
        orbitAngle: angle,
        radius,
        color: inferredType === 'star' ? '#fcd34d' : galaxy.color,
        glowColor: inferredType === 'star' ? '#f59e0b' : galaxy.glowColor,
        category: galaxy.name,
        summary:
          input.summary.trim() ||
          `Newly integrated research topic examining ${cleanName} within ${galaxy.name}.`,
        deepNotes: [
          input.summary.trim() || `Integrated into ${galaxy.name} via automatic correlation.`,
          secondaryGalaxyIds.length > 0
            ? `Establishes ${secondaryGalaxyIds.length} cross-galaxy conceptual bridge(s) with existing research clusters.`
            : `Anchored in orbit around ${parent.name} for progressive deep exploration.`
        ],
        importance: `Auto-correlated into ${galaxy.name} with ${allTargetIds.length} conceptual link(s).`,
        importanceScore: 86,
        researchDate: today,
        tags: cleanTags.length > 0 ? cleanTags : Array.from(queryTokens).slice(0, 4),
        diagrams: [
          {
            id: `diag-${newId}`,
            title: `${cleanName} Synthesis Architecture`,
            kind: 'pathway',
            caption: `Auto-synthesized conceptual pathway anchoring ${cleanName} to ${parent.name}.`,
            nodes: [parent.name, cleanName, ...allTargetIds.slice(0, 2).map((id) => nodeMap.get(id)?.name ?? 'Related Node')]
          }
        ],
        references: [
          {
            title: `${cleanName}: Integrated Research Dossier`,
            authors: 'Astralis Dynamic Expansion',
            year: new Date().getFullYear(),
            venue: `${galaxy.name} Sector`
          }
        ],
        trending: true,
        bornAt: nowPerf
      };

      const newEdges: CelestialEdge[] = [
        {
          id: `e-orb-${parent.id}-${newId}`,
          source: parent.id,
          target: newId,
          kind: 'orbital',
          strength: 0.72,
          bornAt: nowPerf
        }
      ];

      for (const targetId of allTargetIds) {
        const target = nodeMap.get(targetId)!;
        newEdges.push({
          id: `e-dyn-${newId}-${targetId}`,
          source: newId,
          target: targetId,
          kind: target.galaxyId !== galaxy.id ? 'cross_galaxy' : 'conceptual',
          label: target.galaxyId !== galaxy.id ? 'Discovered Cross-Galaxy Bridge' : 'Related Concept',
          strength: 0.85,
          bornAt: nowPerf
        });
      }

      setCustomNodes((prev) => [...prev, newNode]);
      setCustomEdges((prev) => [...prev, ...newEdges]);
      recordHistory(newNode, 'discovered');

      return {
        status: 'created',
        node: newNode,
        newEdgesCount: newEdges.length
      };
    },
    [nodes, edges, nodeMap, config.autoLinkDepth, recordHistory]
  );

  return {
    nodes,
    edges,
    nodeMap,
    config,
    updateConfig,
    savedIds,
    toggleSaved,
    history,
    recordHistory,
    collapsedIds,
    toggleCollapse,
    getRelatedNodes,
    getChildCount,
    addResearchedTopic
  };
}
