import type { CelestialEdge, CelestialNode } from '../types/universe';

export type VisualFigureKind =
  | 'layered_stack'
  | 'tradeoff_curve'
  | 'network_topology'
  | 'lifecycle_cycle'
  | 'scaling_chart';

export interface LectureVisualFigure {
  title: string;
  caption: string;
  kind: VisualFigureKind;
  labels: string[];
  metricNote: string;
}

export interface LectureVideoResource {
  title: string;
  channel: string;
  duration: string;
  youtubeId?: string;
  youtubeUrl: string;
  summary: string;
}

export interface LectureSubSection {
  heading: string;
  content: string;
}

export interface LectureKeyTerm {
  term: string;
  definition: string;
}

export interface LectureStage {
  id: string;
  stepLabel: string;
  title: string;
  kind: 'start' | 'concept' | 'decision' | 'branch_a' | 'branch_b' | 'synthesis' | 'feedback';
  shortSubtitle: string;
  lectureBody: string[];
  subSections: LectureSubSection[];
  keyPoints: string[];
  keyTerms: LectureKeyTerm[];
  visualFigure: LectureVisualFigure;
  videos: LectureVideoResource[];
  nextIds: string[];
}

export interface FlowchartLectureData {
  topicId: string;
  topicName: string;
  category: string;
  estimatedMinutes: number;
  learningObjective: string;
  stages: LectureStage[];
}

interface DomainBlueprint {
  coreDriver: string;
  formalIntuition: string;
  subsystems: string[];
  governanceOrControl: string;
  branchALabel: string;
  branchADesc: string;
  branchBLabel: string;
  branchBDesc: string;
  failureMode: string;
  renewalLoop: string;
  keyTerms: LectureKeyTerm[];
  curatedVideos: Array<{ title: string; channel: string; duration: string; youtubeId: string; summary: string }>;
}

const GALAXY_BLUEPRINTS: Record<string, DomainBlueprint> = {
  'gal-history': {
    coreDriver: 'collective coordination across large populations where individual actors cannot independently build, finance, or sustain shared public systems',
    formalIntuition: 'Systems of civilization behave as coupled socio-technical networks: physical infrastructure creates spatial capacity, institutions allocate rights and capital, and information layers synchronize maintenance and trust across decades.',
    subsystems: [
      'Physical Arteries — water distribution, transit corridors, energy grids, sanitation mains, and civic commons',
      'Institutional Protocols — municipal codes, long-horizon capital budgets, zoning law, and utility regulation',
      'Information & Telemetry Layers — cadasters, public ledgers, real-time load sensors, and inspection audits'
    ],
    governanceOrControl: 'capital allocation, public-private coordination, engineering standards, and multi-decade lifecycle stewardship',
    branchALabel: 'Resilience & Redundancy',
    branchADesc: 'Designing N+1 backup paths, islanding substations, oversized drainage margins, and decentralized fallback nodes so local shocks cannot cascade into city-wide failure.',
    branchBLabel: 'Capacity & Scaling',
    branchBDesc: 'Expanding throughput, multimodal interoperability, and equitable access across growing metropolitan corridors without collapsing marginal efficiency.',
    failureMode: 'deferred maintenance debt, single-point distribution bottlenecks, institutional silos, and cascading cross-network outages (power failure halting water pumping and transit)',
    renewalLoop: 'continuous sensor telemetry, dedicated lifecycle depreciation reserves, transparent public audits, and modular retrofitting',
    keyTerms: [
      { term: 'Network Externality', definition: 'Value and reliability of shared infrastructure compound non-linearly as more nodes interconnect.' },
      { term: 'Maintenance Debt', definition: 'Deferred repair cost that compounds exponentially as structural wear crosses failure thresholds.' },
      { term: 'Cascading Failure', definition: 'Propagation of a localized outage across coupled energy, water, communications, and transit grids.' },
      { term: 'N+1 Redundancy', definition: 'Engineering margin ensuring a system keeps operating at full load even if a primary component fails.' }
    ],
    curatedVideos: [
      {
        title: 'How the Power Grid Works & Fails',
        channel: 'Practical Engineering',
        duration: '14:22',
        youtubeId: 'v1BMWczn7O0',
        summary: 'Visual engineering breakdown of grid synchronization, load balancing, and cascading blackout mechanics.'
      },
      {
        title: 'How Cities Are Designed for Resilience',
        channel: 'Wendover / Urban Systems',
        duration: '16:08',
        youtubeId: 'b7e-7gM8oG4',
        summary: 'Systems-level exploration of urban corridors, utility tunnels, and long-horizon civic planning.'
      }
    ]
  },
  'gal-physics': {
    coreDriver: 'conservation laws, gauge symmetries, and variational action principles governing matter, fields, and spacetime evolution',
    formalIntuition: 'Physical dynamics follow extremal trajectories of an action functional S = ∫ L dt; local and global symmetries of L directly constrain every observable transition and conservation law.',
    subsystems: [
      'State Space & Observables — quantum amplitudes, relativistic metrics, and boundary conditions',
      'Coupling & Interaction Hamiltonians — gauge bosons, exchange terms, and non-linear self-interactions',
      'Measurement & Decoherence Channels — interferometric readouts, noise floors, and environmental entanglement'
    ],
    governanceOrControl: 'symmetry invariants, renormalization group flow across energy scales, and experimental precision ceilings',
    branchALabel: 'Perturbative / Weak-Coupling',
    branchADesc: 'Expanding interactions around solvable free-field baselines via Feynman diagrams to compute ultra-high-precision spectra and scattering amplitudes.',
    branchBLabel: 'Non-Perturbative / Emergent',
    branchBDesc: 'Capturing topological phases, holographic dualities, and strongly correlated collective states where perturbative expansions diverge.',
    failureMode: 'environmental decoherence, unregularized ultraviolet divergences, horizon information paradoxes, and systematic detector noise',
    renewalLoop: 'precision metrology calibration, theoretical duality cross-checks, and next-generation collider or interferometric validation',
    keyTerms: [
      { term: 'Unitary Evolution', definition: 'Probability-preserving state transformation generated by a Hermitian Hamiltonian operator.' },
      { term: 'Decoherence', definition: 'Loss of phase coherence as a quantum system entangles with uncontrolled environmental degrees of freedom.' },
      { term: 'Renormalization', definition: 'Systematic flow of effective coupling constants as observation energy scale changes.' },
      { term: 'Noether Current', definition: 'Conserved physical quantity guaranteed by every continuous symmetry of the system Lagrangian.' }
    ],
    curatedVideos: [
      {
        title: 'Quantum Entanglement & Spooky Action at a Distance',
        channel: 'Veritasium',
        duration: '12:41',
        youtubeId: 'ZuvK-od647c',
        summary: 'Clear physical intuition behind Bell’s inequality, spin correlations, and local realism tests.'
      },
      {
        title: 'The Physics of Black Hole Entropy & Information',
        channel: 'PBS Space Time',
        duration: '15:18',
        youtubeId: 'yWO-cvGETRQ',
        summary: 'Deep lecture on Bekenstein-Hawking area scaling, Hawking radiation, and holographic duality.'
      }
    ]
  },
  'gal-ai': {
    coreDriver: 'compressing statistical, structural, and causal regularities from data into generalizable, composable internal representations',
    formalIntuition: 'Modern neural architectures operate as differentiable computational graphs where residual streams carry superimposed concept vectors transformed layer-by-layer via content-addressable attention and gated non-linearities.',
    subsystems: [
      'Encoding & Inductive Priors — subword/multimodal tokenization, rotary positional geometry, and normalization',
      'Core Routing & Compute Layers — multi-head self-attention, sparse Mixture-of-Experts, and state-space mixers',
      'Optimization & Verification — pretraining loss scaling, reinforcement learning verifiers, and mechanistic alignment'
    ],
    governanceOrControl: 'Chinchilla compute-optimal scaling, HBM memory bandwidth walls, and mechanistic interpretability auditing',
    branchALabel: 'Pretraining Representation',
    branchADesc: 'Compressing world knowledge and reusable induction circuits into model weights via self-supervised prediction across massive corpora.',
    branchBLabel: 'Test-Time Search & Verification',
    branchBDesc: 'Allocating dynamic inference-time compute to branch reasoning paths, check intermediate invariants, and self-correct errors.',
    failureMode: 'reward hacking, out-of-distribution hallucination, polysemantic feature superposition, and quadratic KV-cache memory bottlenecks',
    renewalLoop: 'sparse autoencoder circuit auditing, formal verifier synthetic data loops, and targeted post-training refinement',
    keyTerms: [
      { term: 'Residual Stream', definition: 'Shared vector highway read from and written to additively by every attention head and MLP block.' },
      { term: 'Induction Head', definition: 'Attention circuit that implements in-context pattern copying across arbitrary token sequences.' },
      { term: 'Superposition', definition: 'Packing more conceptual features into a layer than it has orthogonal dimensions via near-orthogonal directions.' },
      { term: 'Test-Time Compute', definition: 'Scaling problem-solving accuracy by spending extra inference tokens on search and verification.' }
    ],
    curatedVideos: [
      {
        title: 'Attention in Transformers, Visually Explained',
        channel: '3Blue1Brown',
        duration: '26:09',
        youtubeId: 'eMlx5fFNoYc',
        summary: 'Gold-standard visual lecture on query-key-value projections, softmax routing, and multi-head attention.'
      },
      {
        title: 'But What Is a GPT? Visual Intro to Transformers',
        channel: '3Blue1Brown',
        duration: '27:14',
        youtubeId: 'wjZofJX0v4M',
        summary: 'Complete end-to-end walkthrough of embeddings, residual streams, and next-token prediction.'
      }
    ]
  },
  'gal-neuro': {
    coreDriver: 'self-organizing biochemical and electrical networks operating far from thermodynamic equilibrium under strict metabolic budgets',
    formalIntuition: 'Biological intelligence couples fast millisecond spike dynamics with slow molecular gene-regulatory remodeling, continuously minimizing sensory prediction error while preserving homeostatic stability.',
    subsystems: [
      'Molecular Machinery — ligand/voltage-gated ion channels, enzymatic cascades, chromatin complexes, and folded proteins',
      'Cellular Circuit Motifs — excitatory-inhibitory cortical microcircuits, dendritic compartments, and oscillatory gating',
      'Systems-Level Plasticity — sleep consolidation, neuromodulatory gain control, and adaptive immune/cellular repair'
    ],
    governanceOrControl: 'homeostatic setpoints, metabolic ATP budgets, feedback inhibition, and evolutionary conservation constraints',
    branchALabel: 'Fast Signaling & Dynamics',
    branchADesc: 'Millisecond action potentials, phase-locked gamma/theta rhythms, and allosteric conformational shifts driving real-time perception and action.',
    branchBLabel: 'Slow Structural Remodeling',
    branchBDesc: 'Gene transcription, synaptic spine stabilization, and epigenetic chromatin programming encoding durable memory and cell fate.',
    failureMode: 'protein misfolding aggregation, excitotoxic runaway firing, epigenetic drift, and homeostatic collapse',
    renewalLoop: 'autophagy proteostasis, sleep-dependent synaptic downscaling, and continuous cellular turnover',
    keyTerms: [
      { term: 'Predictive Coding', definition: 'Cortical architecture propagating top-down expectations and passing only prediction residuals upward.' },
      { term: 'Long-Term Potentiation', definition: 'Persistent strengthening of synaptic transmission driven by coincident pre- and post-synaptic activity.' },
      { term: 'Allostery', definition: 'Regulation of a protein’s active site via conformational shift triggered at a distant binding pocket.' },
      { term: 'Homeostasis', definition: 'Closed-loop biological regulation maintaining internal variables within viable operating bounds.' }
    ],
    curatedVideos: [
      {
        title: 'AlphaFold & Solving the Protein Folding Problem',
        channel: 'DeepMind',
        duration: '08:12',
        youtubeId: 'gg7WjuFs8F4',
        summary: 'Visual overview of how 3D structure prediction unlocked programmable structural biology.'
      },
      {
        title: 'How CRISPR Lets Us Edit Our DNA',
        channel: 'TED / Jennifer Doudna',
        duration: '15:53',
        youtubeId: 'TdBAHexVYzc',
        summary: 'First-principles explanation of RNA-guided Cas9 DNA recognition and precision genome editing.'
      }
    ]
  },
  'gal-math': {
    coreDriver: 'isolating structure-preserving invariants and universal properties that hold regardless of coordinate system or encoding',
    formalIntuition: 'Mathematical abstraction strips away incidental representation details so that a single theorem about morphisms, entropy, or homology simultaneously solves problems in physics, computation, and engineering.',
    subsystems: [
      'Axiomatic Objects & Spaces — manifolds, topological spaces, categories, and probability measures',
      'Morphisms & Operators — continuous maps, functors, linear operators, and boundary homomorphisms',
      'Invariants & Bounds — homology groups, Shannon entropy ceilings, spectral gaps, and duality theorems'
    ],
    governanceOrControl: 'deductive proof rigor, boundary counterexample testing, and functorial equivalence preservation',
    branchALabel: 'Constructive / Algorithmic',
    branchADesc: 'Building explicit algorithms, error-correcting codes, and tight complexity bounds that quantify exact computational resources.',
    branchBLabel: 'Structural / Abstract',
    branchBDesc: 'Lifting concrete structures into categorical or topological frameworks to uncover deep cross-domain dualities.',
    failureMode: 'hidden regularity assumptions, Gödel/Turing undecidability barriers, and pathological boundary counterexamples',
    renewalLoop: 'formal proof verification (Lean/Coq), conjecture-refutation cycles, and cross-field theorem translation',
    keyTerms: [
      { term: 'Invariant', definition: 'Property of a mathematical object that remains unchanged under a specified class of transformations.' },
      { term: 'Shannon Entropy', definition: 'Expected minimum average bit length H(X) required to losslessly encode draws from a source.' },
      { term: 'Functor', definition: 'Structure-preserving mapping between categories that carries both objects and morphisms consistently.' },
      { term: 'Homology', definition: 'Algebraic signature counting multi-dimensional holes and connectivity features of a topological space.' }
    ],
    curatedVideos: [
      {
        title: 'Information Theory & Entropy Visually Explained',
        channel: '3Blue1Brown',
        duration: '16:28',
        youtubeId: 'v68zYyaEmEA',
        summary: 'Deep intuitive derivation of bits, expected information gain, and Shannon entropy.'
      },
      {
        title: 'The Essence of Topology & Invariants',
        channel: '3Blue1Brown',
        duration: '18:04',
        youtubeId: 'IQqtsm-bBRU',
        summary: 'Visual journey through continuous deformations, winding numbers, and topological proof techniques.'
      }
    ]
  },
  'gal-materials': {
    coreDriver: 'engineering atomic crystal symmetry, electronic band topology, and mesoscale interfaces to push physical transport limits',
    formalIntuition: 'Macroscopic device ceilings—from 20-Tesla fusion magnets to femtojoule optical interconnects—trace directly back to quantum electron pairing, phonon scattering, and atomic defect control at nanometer interfaces.',
    subsystems: [
      'Atomic & Electronic Lattice — crystal symmetry, flat bands, Cooper pairing, and topological edge states',
      'Mesoscale Fabrication & Interfaces — epitaxial thin films, silicon waveguides, and grain-boundary engineering',
      'Macroscopic System Integration — cryogenic cooling, thermal flux extraction, and high-field coil mechanics'
    ],
    governanceOrControl: 'thermodynamic phase stability, manufacturing defect yields, and system-level energy return ratios',
    branchALabel: 'Quantum & Optical Transport',
    branchADesc: 'Suppressing resistive dissipation and interconnect loss via superconductivity, spintronics, and on-chip photonic waveguides.',
    branchBLabel: 'Thermal & Structural Endurance',
    branchBDesc: 'Engineering materials that withstand extreme neutron flux, thermal shock, and high-cycle mechanical or electrochemical stress.',
    failureMode: 'superconducting quench propagation, dendrite shorting, thermal runaway, and interface defect scattering',
    renewalLoop: 'ML-guided crystal screening, operando microscopy diagnostics, and automated closed-loop synthesis',
    keyTerms: [
      { term: 'Cooper Pair', definition: 'Bound pair of electrons moving coherently through a crystal lattice without electrical resistance.' },
      { term: 'Band Topology', definition: 'Global geometric twist of electronic wavefunctions guaranteeing dissipationless edge conduction.' },
      { term: 'Quench', definition: 'Sudden localized loss of superconductivity causing stored magnetic energy to convert into intense heat.' },
      { term: 'Waveguide Mode', definition: 'Confined electromagnetic field pattern propagating along a high-index silicon photonic channel.' }
    ],
    curatedVideos: [
      {
        title: 'How Superconductors & High-Field Magnets Work',
        channel: 'Veritasium / Physics',
        duration: '14:55',
        youtubeId: 'h6FYs_AUCsQ',
        summary: 'Visual exploration of Meissner expulsion, flux pinning, and high-temperature superconducting tapes.'
      },
      {
        title: 'Inside Magnetic Confinement Fusion & Tokamaks',
        channel: 'Real Engineering',
        duration: '19:10',
        youtubeId: '4Bkbu5b1sK8',
        summary: 'Engineering breakdown of plasma confinement, HTS magnets, and thermal exhaust management.'
      }
    ]
  }
};

export function buildYoutubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function generateFlowchartLecture(
  node: CelestialNode,
  related: Array<{ node: CelestialNode; edge: CelestialEdge }>
): FlowchartLectureData {
  const bp = GALAXY_BLUEPRINTS[node.galaxyId] ?? GALAXY_BLUEPRINTS['gal-history'];
  const nameLower = node.name.toLowerCase();
  const isInfra =
    nameLower.includes('infrastructure') ||
    nameLower.includes('civic') ||
    nameLower.includes('urban') ||
    nameLower.includes('corridor');

  const topRelated = related.slice(0, 4).map((r) => r.node.name);
  const crossRelated = related.filter((r) => r.edge.kind === 'cross_galaxy').slice(0, 2);

  const primaryVid = bp.curatedVideos[0];
  const secondaryVid = bp.curatedVideos[1] ?? bp.curatedVideos[0];

  const makeStageVideos = (topicFocus: string, includeCurated?: typeof primaryVid): LectureVideoResource[] => {
    const list: LectureVideoResource[] = [];
    if (includeCurated) {
      list.push({
        title: includeCurated.title,
        channel: includeCurated.channel,
        duration: includeCurated.duration,
        youtubeId: includeCurated.youtubeId,
        youtubeUrl: `https://www.youtube.com/watch?v=${includeCurated.youtubeId}`,
        summary: includeCurated.summary
      });
    }
    list.push({
      title: `${node.name}: ${topicFocus} (Video Lectures)`,
      channel: 'YouTube Curated Search',
      duration: 'Playlist',
      youtubeUrl: buildYoutubeSearchUrl(`${node.name} ${topicFocus} lecture explained`),
      summary: `Direct YouTube lecture search covering ${topicFocus.toLowerCase()} in ${node.name}.`
    });
    return list;
  };

  const stages: LectureStage[] = [
    {
      id: 'st-1',
      stepLabel: 'STEP 01 · ORIGIN',
      title: isInfra ? `1. Why ${node.name} Exists` : `1. First Principles of ${node.name}`,
      kind: 'start',
      shortSubtitle: 'Core problem, scope & intuition',
      lectureBody: [
        node.summary,
        `At its foundation, ${node.name} arises from ${bp.coreDriver}. Studying it from first principles means understanding the exact bottleneck or physical constraint that forced this domain into existence—before memorizing terminology or surface implementations.`,
        node.importance
      ],
      subSections: [
        {
          heading: 'Core Mental Model',
          content: bp.formalIntuition
        },
        {
          heading: 'Position in the Knowledge Universe',
          content: `Anchored inside ${node.category} (${node.type.replace('_', ' ')} tier, significance ${node.importanceScore}/100).${node.orderPath ? ` Recommended study sequence index: #${node.orderPath}.` : ''} ${node.deepNotes[0] ?? ''}`
        }
      ],
      keyPoints: [
        `Primary domain: ${node.category} — establishes the foundational vocabulary for downstream subtopics.`,
        ...node.deepNotes.slice(0, 2),
        topRelated[0] ? `Directly connects to ${topRelated.slice(0, 2).join(' and ')} in the concept graph.` : `Forms an anchor hub inside ${node.category}.`
      ],
      keyTerms: bp.keyTerms.slice(0, 2),
      visualFigure: {
        title: `Figure 1.1 · Conceptual Scope of ${node.name}`,
        caption: `High-level functional layers connecting foundational drivers to observable outcomes in ${node.name}.`,
        kind: 'layered_stack',
        labels: [
          'Foundational Constraint',
          node.name,
          bp.subsystems[0].split(' — ')[0],
          'Observable System Impact'
        ],
        metricNote: `Significance ${node.importanceScore}/100 · ${node.category}`
      },
      videos: makeStageVideos('first principles introduction', primaryVid),
      nextIds: ['st-2']
    },
    {
      id: 'st-2',
      stepLabel: 'STEP 02 · STRUCTURE',
      title: isInfra ? '2. Core Physical & Institutional Layers' : '2. Core Architecture & Subsystems',
      kind: 'concept',
      shortSubtitle: 'Interlocking components & flow',
      lectureBody: [
        `Every real-world instance of ${node.name} operates as a three-tier coupled architecture. Isolating a single layer misses how constraints at the base dictate performance at the top.`,
        isInfra
          ? `In ${node.name}, tangible physical corridors (water mains, power feeders, transit lines, public facilities) remain viable only when coupled to institutional rules (building standards, financing reserves, governance charters) and live telemetry networks.`
          : `Inside ${node.name}, substrate properties establish hard theoretical ceilings, middle-layer protocols route information or energy across components, and verification layers keep drift in check.`
      ],
      subSections: [
        {
          heading: 'Cross-Layer Coupling Dynamics',
          content: `When stress hits one layer—such as peak load, noisy input, or structural fatigue—it propagates across interfaces. Mastering ${node.name} requires tracing how signals and loads cross every boundary.`
        },
        {
          heading: 'Structural Pipeline',
          content: node.diagrams[0]?.nodes?.length
            ? `Key operational stages mapped in this topic: ${node.diagrams[0].nodes.join(' → ')}.`
            : `Inputs enter through the substrate layer, pass through coordinated control mechanisms, and yield measurable outputs audited against domain invariants.`
        }
      ],
      keyPoints: bp.subsystems,
      keyTerms: bp.keyTerms.slice(2, 4),
      visualFigure: {
        title: `Figure 2.1 · ${node.name} Subsystem Topology`,
        caption: `Interconnected node map showing how core subsystems exchange load, signals, and verification feedback.`,
        kind: 'network_topology',
        labels: [
          node.name.split(' ').slice(0, 2).join(' '),
          bp.subsystems[0].split(' — ')[0],
          bp.subsystems[1].split(' — ')[0],
          bp.subsystems[2].split(' — ')[0]
        ],
        metricNote: '3 coupled architectural tiers'
      },
      videos: makeStageVideos('architecture and subsystems'),
      nextIds: ['st-3']
    },
    {
      id: 'st-3',
      stepLabel: 'STEP 03 · DECISION',
      title: isInfra ? '3. Governance, Standards & Tradeoffs' : '3. Governing Constraints & Tradeoffs',
      kind: 'decision',
      shortSubtitle: 'Primary design frontier',
      lectureBody: [
        `At the heart of ${node.name} sits an unavoidable design frontier governed by ${bp.governanceOrControl}. You cannot maximize every objective simultaneously; every real design chooses an explicit operating point along the Pareto curve.`,
        `This decision splits the study of ${node.name} into two complementary branches: Branch A (${bp.branchALabel}) and Branch B (${bp.branchBLabel}). Explore both branches in sequence to see how advanced systems reconcile them.`
      ],
      subSections: [
        {
          heading: 'Why the Tradeoff Exists',
          content: `Pushing raw capacity or speed without structural margins increases fragility; conversely, over-engineering safety buffers without modular scaling stalls throughput and raises marginal cost.`
        }
      ],
      keyPoints: [
        `Governing control plane: ${bp.governanceOrControl}.`,
        `Branch A focus: ${bp.branchALabel}.`,
        `Branch B focus: ${bp.branchBLabel}.`
      ],
      keyTerms: bp.keyTerms.slice(0, 2),
      visualFigure: {
        title: `Figure 3.1 · Pareto Tradeoff Frontier`,
        caption: `Balancing ${bp.branchALabel} against ${bp.branchBLabel} defines the feasible engineering envelope for ${node.name}.`,
        kind: 'tradeoff_curve',
        labels: [bp.branchALabel, bp.branchBLabel, 'Optimal Operating Region', 'Fragile Overload'],
        metricNote: 'Pareto Efficiency Curve'
      },
      videos: makeStageVideos('tradeoffs and design principles', secondaryVid),
      nextIds: ['st-4a', 'st-4b']
    },
    {
      id: 'st-4a',
      stepLabel: 'BRANCH A',
      title: `4A. ${bp.branchALabel}`,
      kind: 'branch_a',
      shortSubtitle: 'Stability, margins & invariants',
      lectureBody: [
        bp.branchADesc,
        `Within ${node.name}, this branch concentrates on preserving core invariants under worst-case perturbations, environmental noise, or unexpected demand spikes. Rather than assuming ideal operating conditions, it designs graceful degradation directly into the architecture.`
      ],
      subSections: [
        {
          heading: 'Engineering Invariants & Isolation',
          content: `Fault isolation boundaries stop localized failures from propagating globally. By introducing clear checkpoints, redundancy margins, and deterministic fallback modes, the system remains trustworthy under stress.`
        }
      ],
      keyPoints: [
        `Protects critical invariants inside ${node.name} during high-stress regimes.`,
        `Decouples local faults from systemic collapse via explicit isolation boundaries.`,
        topRelated[0] ? `Closely reinforces ${topRelated[0]} within ${node.category}.` : `Anchors reliability research across ${node.category}.`
      ],
      keyTerms: [bp.keyTerms[3] ?? bp.keyTerms[0]],
      visualFigure: {
        title: `Figure 4A · ${bp.branchALabel} Protection Envelope`,
        caption: `Layered containment and margin preservation keeping ${node.name} stable under external shocks.`,
        kind: 'layered_stack',
        labels: ['Shock / Perturbation', 'Isolation Boundary', 'Fallback Redundancy', 'Preserved Invariant'],
        metricNote: 'Fault-Tolerant Margin'
      },
      videos: makeStageVideos(bp.branchALabel),
      nextIds: ['st-5']
    },
    {
      id: 'st-4b',
      stepLabel: 'BRANCH B',
      title: `4B. ${bp.branchBLabel}`,
      kind: 'branch_b',
      shortSubtitle: 'Throughput, modularity & scale',
      lectureBody: [
        bp.branchBDesc,
        `In ${node.name}, scaling across orders of magnitude is rarely linear. New regimes emerge at larger sizes—requiring standardized interfaces, hierarchical abstraction, and amortizing fixed overhead across wider networks.`
      ],
      subSections: [
        {
          heading: 'Scaling Laws & Modularity',
          content: `Clean interface contracts allow independent subsystems to upgrade without rewriting the entire stack. As scale rises, bottlenecks shift from raw core components to interconnects, coordination latency, and verification cost.`
        }
      ],
      keyPoints: [
        `Drives compounding capability and lower marginal cost as ${node.name} scales.`,
        `Standardized interfaces enable parallel innovation across interdependent subsystems.`,
        topRelated[1] ? `Interacts directly with ${topRelated[1]} in high-scale regimes.` : `Pushes the frontier of ${node.category}.`
      ],
      keyTerms: [bp.keyTerms[0]],
      visualFigure: {
        title: `Figure 4B · ${bp.branchBLabel} Scaling Dynamics`,
        caption: `Non-linear performance gain vs. coordination overhead across increasing system scale.`,
        kind: 'scaling_chart',
        labels: ['Small Prototype', 'Modular Inflection', 'Network Scale', 'Frontier Ceiling'],
        metricNote: 'Log-Scale Growth Profile'
      },
      videos: makeStageVideos(bp.branchBLabel),
      nextIds: ['st-5']
    },
    {
      id: 'st-5',
      stepLabel: 'STEP 05 · RISKS',
      title: '5. Failure Modes & Bottlenecks',
      kind: 'synthesis',
      shortSubtitle: 'Where real systems break',
      lectureBody: [
        `Both branches converge at operational reality: understanding exactly how ${node.name} fails gives you sharper diagnostic intuition than studying textbook successes alone.`,
        `Recurring failure signatures include ${bp.failureMode}. Crucially, these failures rarely manifest linearly—hidden debt and micro-stresses accumulate below visible thresholds until a single perturbation triggers a rapid phase-shift breakdown.`
      ],
      subSections: [
        {
          heading: 'Early Diagnostic Signals',
          content: `Before macroscopic collapse, warning indicators appear at interface boundaries: rising latency, narrowing safety margins, anomalous variance, or unaddressed maintenance backlogs. Pairing instrumentation directly with corrective authority prevents silent drift.`
        }
      ],
      keyPoints: [
        `Primary breakdown vector: ${bp.failureMode}.`,
        `Threshold effects turn gradual neglect into abrupt systemic outages.`,
        `Interface telemetry provides the earliest actionable warning window.`
      ],
      keyTerms: [bp.keyTerms[1] ?? bp.keyTerms[0], bp.keyTerms[2] ?? bp.keyTerms[0]],
      visualFigure: {
        title: `Figure 5.1 · Stress Accumulation & Breakdown Threshold`,
        caption: `System stress remains masked beneath nominal capacity until crossing the critical cascade threshold.`,
        kind: 'tradeoff_curve',
        labels: ['Nominal Margin', 'Hidden Stress Debt', 'Cascade Threshold', 'System Breakdown'],
        metricNote: 'Non-Linear Failure Curve'
      },
      videos: makeStageVideos('failure modes and bottlenecks'),
      nextIds: ['st-6']
    },
    {
      id: 'st-6',
      stepLabel: 'STEP 06 · LOOP',
      title: '6. Adaptive Feedback & Cross-Domain Impact',
      kind: 'feedback',
      shortSubtitle: 'Long-term renewal & bridges',
      lectureBody: [
        `Long-term mastery closes the loop: ${node.name} remains vital over decades through ${bp.renewalLoop}. Operational insights from Step 5 flow directly back into Step 2's architecture and Step 3's governing standards.`,
        crossRelated.length > 0
          ? `Beyond ${node.category}, this topic bridges directly to ${crossRelated.map((c) => `${c.node.name} (${c.node.category})`).join(' and ')}. Tracing these cross-galaxy filaments reveals how breakthroughs in one discipline unlock bottlenecks in another.`
          : `Inside ASTRALIS, follow the numbered subtopics on the universe canvas and the connected links below to continue advancing in order.`
      ],
      subSections: [
        {
          heading: 'Closed-Loop Continuous Renewal',
          content: `The strongest systems treat failure telemetry, empirical benchmarks, and independent audits as first-class inputs—continuously upgrading components without waiting for catastrophic breakdown.`
        }
      ],
      keyPoints: [
        `Renewal engine: ${bp.renewalLoop}.`,
        topRelated.length > 0
          ? `Recommended next study targets: ${topRelated.slice(0, 3).join(', ')}.`
          : `Follow the next numbered node in ${node.category} to continue the curriculum.`,
        `Indexed research date: ${node.researchDate}.`
      ],
      keyTerms: bp.keyTerms.slice(0, 2),
      visualFigure: {
        title: `Figure 6.1 · Closed-Loop Adaptive Renewal Cycle`,
        caption: `Continuous feedback linking live telemetry back into architectural upgrades and governance standards.`,
        kind: 'lifecycle_cycle',
        labels: ['Deploy & Operate', 'Audit & Telemetry', 'Diagnose Drift', 'Upgrade Architecture'],
        metricNote: 'Closed Feedback Cycle'
      },
      videos: makeStageVideos('future outlook and synthesis', primaryVid),
      nextIds: ['st-2']
    }
  ];

  return {
    topicId: node.id,
    topicName: node.name,
    category: node.category,
    estimatedMinutes: 12,
    learningObjective: `Master ${node.name} through an extensive 7-stage flowchart lecture covering first principles, layered architecture, governing tradeoffs, branching mechanisms, failure thresholds, visual diagrams, and curated video lectures.`,
    stages
  };
}
