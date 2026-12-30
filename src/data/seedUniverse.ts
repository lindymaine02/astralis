import type {
  CelestialEdge,
  CelestialNode,
  CelestialType,
  DiagramKind,
  ResearchDiagram,
  ResearchReference
} from '../types/universe';

interface GalaxySeed {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
  glowColor: string;
  summary: string;
  importance: string;
  tags: string[];
}

export const GALAXY_SEEDS: GalaxySeed[] = [
  {
    id: 'gal-physics',
    name: 'Physics & Cosmology',
    x: -1150,
    y: -640,
    color: '#60a5fa',
    glowColor: '#3b82f6',
    summary: 'Fundamental laws governing spacetime, quantum fields, thermodynamics, and cosmic structure.',
    importance: 'Provides the mathematical bedrock for energy, computation, and the evolution of the observable universe.',
    tags: ['quantum', 'relativity', 'cosmology', 'entropy', 'spacetime', 'fields']
  },
  {
    id: 'gal-ai',
    name: 'Artificial Intelligence',
    x: 1120,
    y: -580,
    color: '#a78bfa',
    glowColor: '#8b5cf6',
    summary: 'Computational architectures, representation learning, reasoning engines, and alignment theory.',
    importance: 'Reshapes scientific discovery, human-machine cognition, and autonomous problem solving at planetary scale.',
    tags: ['transformers', 'neural', 'attention', 'inference', 'alignment', 'information']
  },
  {
    id: 'gal-neuro',
    name: 'Neuroscience & Biology',
    x: 1240,
    y: 660,
    color: '#22d3ee',
    glowColor: '#06b6d4',
    summary: 'Cellular computation, cortical networks, genetic editing, and molecular self-assembly.',
    importance: 'Unlocks biological intelligence, longevity mechanisms, and precision therapeutics.',
    tags: ['cortex', 'synapse', 'crispr', 'folding', 'genomics', 'cognition']
  },
  {
    id: 'gal-math',
    name: 'Mathematics & Logic',
    x: -40,
    y: -90,
    color: '#fbbf24',
    glowColor: '#f59e0b',
    summary: 'Abstract structures, symmetry, category theory, topology, and algorithmic information.',
    importance: 'Serves as the universal connective tissue uniting physics, computation, and biological modeling.',
    tags: ['topology', 'symmetry', 'category', 'information', 'proof', 'geometry']
  },
  {
    id: 'gal-materials',
    name: 'Materials & Energy',
    x: -1080,
    y: 690,
    color: '#2dd4bf',
    glowColor: '#14b8a6',
    summary: 'Quantum materials, fusion plasma confinement, solid-state storage, and photonic substrates.',
    importance: 'Determines physical ceilings for clean energy abundance and post-silicon hardware.',
    tags: ['superconductor', 'fusion', 'photonics', 'topological', 'battery', 'plasma']
  },
  {
    id: 'gal-history',
    name: 'Civilization & Systems',
    x: 60,
    y: 1080,
    color: '#818cf8',
    glowColor: '#6366f1',
    summary: 'Long-arc human networks, epistemic institutions, trade corridors, and complex adaptive societies.',
    importance: 'Illuminates how ideas, technologies, and institutions co-evolve across centuries.',
    tags: ['networks', 'epistemology', 'printing', 'trade', 'governance', 'complexity']
  }
];

interface CuratedTopicSpec {
  id: string;
  name: string;
  type: Exclude<CelestialType, 'galaxy'>;
  galaxyId: string;
  secondaryGalaxyIds?: string[];
  parentId: string;
  orbitRadius: number;
  orbitAngleDeg: number;
  summary: string;
  deepNotes: string[];
  importance: string;
  importanceScore: number;
  researchDate: string;
  tags: string[];
  trending?: boolean;
  diagrams: ResearchDiagram[];
  references: ResearchReference[];
}

const CURATED_TOPICS: CuratedTopicSpec[] = [
  // === PHYSICS & COSMOLOGY ===
  {
    id: 'sys-quantum',
    name: 'Quantum Mechanics',
    type: 'solar_system',
    galaxyId: 'gal-physics',
    secondaryGalaxyIds: ['gal-math'],
    parentId: 'gal-physics',
    orbitRadius: 270,
    orbitAngleDeg: -140,
    summary: 'Non-classical framework describing matter and fields via wavefunctions, superposition, and unitary evolution.',
    deepNotes: [
      'Hilbert-space operators replace classical phase-space observables, introducing fundamental commutation limits.',
      'Decoherence explains the apparent classicality of macroscopic pointers through environmental entanglement.'
    ],
    importance: 'Underpins semiconductors, lasers, atomic clocks, and fault-tolerant quantum computing.',
    importanceScore: 98,
    researchDate: '2026-11-18',
    tags: ['quantum', 'hilbert', 'entanglement', 'decoherence', 'fields'],
    trending: true,
    diagrams: [
      {
        id: 'd-qm-1',
        title: 'Quantum Measurement & Decoherence Flow',
        kind: 'pathway',
        caption: 'State preparation through unitary evolution to environmental branching.',
        nodes: ['Pure State |ψ⟩', 'Unitary U(t)', 'System-Env Coupling', 'Pointer Basis', 'Classical Outcome']
      }
    ],
    references: [
      { title: 'Decoherence, einselection, and the quantum origins of the classical', authors: 'W. H. Zurek', year: 2003, venue: 'Rev. Mod. Phys.' },
      { title: 'Quantum Computation and Quantum Information', authors: 'M. Nielsen & I. Chuang', year: 2010, venue: 'Cambridge Univ. Press' }
    ]
  },
  {
    id: 'pl-entanglement',
    name: 'Quantum Entanglement',
    type: 'planet',
    galaxyId: 'gal-physics',
    secondaryGalaxyIds: ['gal-math'],
    parentId: 'sys-quantum',
    orbitRadius: 112,
    orbitAngleDeg: -35,
    summary: 'Non-separable multi-partite quantum correlations violating local hidden-variable inequalities.',
    deepNotes: [
      'Entanglement entropy scales with boundary area in gapped many-body ground states, linking quantum info to geometry.',
      'Loophole-free Bell tests confirm non-local correlations across kilometer-scale optical links.'
    ],
    importance: 'Primary resource for quantum teleportation, cryptography, and holographic spacetime models.',
    importanceScore: 94,
    researchDate: '2026-10-04',
    tags: ['entanglement', 'bell', 'nonlocality', 'entropy'],
    diagrams: [
      {
        id: 'd-ent-1',
        title: 'Bell-Pair Distribution Topology',
        kind: 'orbital',
        caption: 'Entangled photon pair routed to space-like separated measurement stations.',
        nodes: ['SPDC Source', 'Alice Analyzer', 'Bob Analyzer', 'Coincidence Correlator']
      }
    ],
    references: [
      { title: 'On the Einstein Podolsky Rosen Paradox', authors: 'J. S. Bell', year: 1964, venue: 'Physics Physique Fizika' },
      { title: 'Loophole-free Bell inequality violation using electron spins', authors: 'B. Hensen et al.', year: 2015, venue: 'Nature' }
    ]
  },
  {
    id: 'mn-bell',
    name: "Bell's Inequality",
    type: 'moon',
    galaxyId: 'gal-physics',
    parentId: 'pl-entanglement',
    orbitRadius: 46,
    orbitAngleDeg: 35,
    summary: 'Statistical bound separating local realist theories from quantum mechanical correlations.',
    deepNotes: [
      'CHSH inequality yields classical upper bound S ≤ 2 while quantum singlet states reach Tsirelson bound 2√2.'
    ],
    importance: 'Converted metaphysical debates on quantum reality into testable laboratory experiments.',
    importanceScore: 86,
    researchDate: '2026-09-12',
    tags: ['bell', 'chsh', 'nonlocality'],
    diagrams: [
      {
        id: 'd-bell-1',
        title: 'CHSH Correlation Bound',
        kind: 'architecture',
        caption: 'Classical polytope bounded inside quantum Tsirelson sphere.',
        nodes: ['Local Realism (S≤2)', 'Quantum Bound (2√2)', 'No-Signaling (S≤4)']
      }
    ],
    references: [
      { title: 'Proposed experiment to test local hidden-variable theories', authors: 'Clauser, Horne, Shimony, Holt', year: 1969, venue: 'Phys. Rev. Lett.' }
    ]
  },
  {
    id: 'pl-qec',
    name: 'Quantum Error Correction',
    type: 'planet',
    galaxyId: 'gal-physics',
    secondaryGalaxyIds: ['gal-math', 'gal-ai'],
    parentId: 'sys-quantum',
    orbitRadius: 122,
    orbitAngleDeg: 135,
    summary: 'Encoding logical qubits into entangled physical arrays to suppress decoherence below threshold.',
    deepNotes: [
      'Surface codes and qLDPC codes trade connectivity for dramatically lower physical-to-logical qubit overhead.',
      'Real-time neural decoders increasingly outperform classical minimum-weight perfect matching on correlated noise.'
    ],
    importance: 'The decisive engineering threshold between noisy prototypes and utility-scale quantum processors.',
    importanceScore: 95,
    researchDate: '2026-12-08',
    tags: ['qec', 'surface-code', 'qldpc', 'quantum'],
    trending: true,
    diagrams: [
      {
        id: 'd-qec-1',
        title: 'Stabilizer Syndrome Cycle',
        kind: 'pathway',
        caption: 'Ancilla parity extraction feeding a low-latency syndrome decoder.',
        nodes: ['Data Qubits', 'Parity Ancillas', 'Syndrome Stream', 'Decoder', 'Pauli Frame Update']
      }
    ],
    references: [
      { title: 'Quantum error correction below the surface code threshold', authors: 'Google Quantum AI', year: 2024, venue: 'Nature' }
    ]
  },
  {
    id: 'sys-relativity',
    name: 'Black Hole Thermodynamics',
    type: 'solar_system',
    galaxyId: 'gal-physics',
    secondaryGalaxyIds: ['gal-math'],
    parentId: 'gal-physics',
    orbitRadius: 295,
    orbitAngleDeg: 25,
    summary: 'Unification of general relativity, quantum field theory, and statistical mechanics at event horizons.',
    deepNotes: [
      'Bekenstein-Hawking entropy is proportional to horizon area in Planck units rather than volume.',
      'Quantum extremal surfaces resolve the Page curve for evaporating black holes via entanglement islands.'
    ],
    importance: 'Provides the sharpest theoretical window into non-perturbative quantum gravity.',
    importanceScore: 93,
    researchDate: '2026-11-29',
    tags: ['entropy', 'gravity', 'holography', 'spacetime', 'information'],
    diagrams: [
      {
        id: 'd-bh-1',
        title: 'Page Curve & Entanglement Islands',
        kind: 'timeline',
        caption: 'Radiation entropy rises linearly until Page time, then turns over preserving unitarity.',
        nodes: ['Collapse', 'Hawking Radiation', 'Page Time', 'Island Saddle', 'Evaporation']
      }
    ],
    references: [
      { title: 'Black holes and entropy', authors: 'J. D. Bekenstein', year: 1973, venue: 'Phys. Rev. D' },
      { title: 'The entropy of Hawking radiation', authors: 'Almheiri, Hartman, Maldacena, Shaghoulian, Tajdini', year: 2021, venue: 'Rev. Mod. Phys.' }
    ]
  },
  {
    id: 'pl-holography',
    name: 'Holographic Principle',
    type: 'planet',
    galaxyId: 'gal-physics',
    parentId: 'sys-relativity',
    orbitRadius: 108,
    orbitAngleDeg: -70,
    summary: 'Conjecture that bulk gravitational dynamics are dual to a lower-dimensional quantum boundary theory.',
    deepNotes: [
      'AdS/CFT duality maps bulk geometry and Ryu-Takayanagi minimal surfaces to boundary entanglement structure.'
    ],
    importance: 'Bridges quantum error correction, condensed matter duality, and emergent spacetime.',
    importanceScore: 90,
    researchDate: '2026-10-21',
    tags: ['holography', 'ads-cft', 'entanglement', 'geometry'],
    diagrams: [
      {
        id: 'd-holo-1',
        title: 'Bulk-Boundary Correspondence',
        kind: 'orbital',
        caption: 'Boundary CFT entanglement wedges reconstruct interior AdS bulk operators.',
        nodes: ['Boundary CFT', 'RT Surface', 'Entanglement Wedge', 'Bulk Gravity']
      }
    ],
    references: [
      { title: 'The Large-N Limit of Superconformal Field Theories', authors: 'J. Maldacena', year: 1998, venue: 'Adv. Theor. Math. Phys.' }
    ]
  },
  {
    id: 'star-noether',
    name: 'Emmy Noether',
    type: 'star',
    galaxyId: 'gal-physics',
    secondaryGalaxyIds: ['gal-math'],
    parentId: 'gal-physics',
    orbitRadius: 345,
    orbitAngleDeg: 112,
    summary: 'Mathematician whose 1918 theorem proved every differentiable symmetry corresponds to a conservation law.',
    deepNotes: [
      'Time-translation invariance yields energy conservation; gauge symmetries govern fundamental interaction forces.'
    ],
    importance: 'Single most unifying structural principle in modern theoretical physics and abstract algebra.',
    importanceScore: 96,
    researchDate: '2026-08-19',
    tags: ['symmetry', 'conservation', 'algebra', 'fields'],
    diagrams: [
      {
        id: 'd-noether-1',
        title: 'Symmetry-to-Conservation Mapping',
        kind: 'architecture',
        caption: 'Continuous Lagrangian symmetries directly generate conserved Noether currents.',
        nodes: ['Time Shift → Energy', 'Space Shift → Momentum', 'Rotation → Angular Mom.', 'U(1) Gauge → Charge']
      }
    ],
    references: [
      { title: 'Invariante Variationsprobleme', authors: 'E. Noether', year: 1918, venue: 'Nachr. Ges. Wiss. Göttingen' }
    ]
  },
  {
    id: 'star-ligo',
    name: 'LIGO First Detection',
    type: 'star',
    galaxyId: 'gal-physics',
    parentId: 'gal-physics',
    orbitRadius: 340,
    orbitAngleDeg: -50,
    summary: 'Direct interferometric observation of gravitational waves from a binary black hole merger (GW150914).',
    deepNotes: [
      'Measured sub-proton arm displacements across 4 km Fabry-Pérot cavities, opening gravitational astronomy.'
    ],
    importance: 'Confirmed Einsteinian spacetime ripples directly and birthed multi-messenger astrophysics.',
    importanceScore: 92,
    researchDate: '2026-07-30',
    tags: ['gravity', 'interferometry', 'cosmology'],
    diagrams: [
      {
        id: 'd-ligo-1',
        title: 'Inspiral-Merger-Ringdown Waveform',
        kind: 'timeline',
        caption: 'Chirp frequency rises exponentially during merger before damped quasi-normal ringdown.',
        nodes: ['Orbital Inspiral', 'Chirp Peak', 'Horizon Merger', 'Ringdown']
      }
    ],
    references: [
      { title: 'Observation of Gravitational Waves from a Binary Black Hole Merger', authors: 'LIGO Scientific Collaboration', year: 2016, venue: 'Phys. Rev. Lett.' }
    ]
  },

  // === ARTIFICIAL INTELLIGENCE ===
  {
    id: 'sys-transformers',
    name: 'Transformer Architectures',
    type: 'solar_system',
    galaxyId: 'gal-ai',
    secondaryGalaxyIds: ['gal-neuro', 'gal-math'],
    parentId: 'gal-ai',
    orbitRadius: 265,
    orbitAngleDeg: -145,
    summary: 'Sequence-to-sequence neural networks built on parallelizable self-attention and residual streams.',
    deepNotes: [
      'Residual streams act as shared high-dimensional communication channels read and written by attention heads and MLPs.',
      'Mixture-of-Experts and sparse state-space hybrids push context windows past millions of tokens.'
    ],
    importance: 'Core computational engine behind frontier language, vision, code, and scientific foundation models.',
    importanceScore: 99,
    researchDate: '2026-12-14',
    tags: ['transformers', 'attention', 'neural', 'scaling', 'inference'],
    trending: true,
    diagrams: [
      {
        id: 'd-tr-1',
        title: 'Residual Stream & Attention Block',
        kind: 'architecture',
        caption: 'Pre-norm multi-head attention and gated feed-forward layers compose linearly on the residual highway.',
        nodes: ['Token + RoPE', 'RMSNorm', 'Multi-Head Attention', 'SwiGLU FFN', 'Logit Projection']
      }
    ],
    references: [
      { title: 'Attention Is All You Need', authors: 'Vaswani et al.', year: 2017, venue: 'NeurIPS' },
      { title: 'A Mathematical Framework for Transformer Circuits', authors: 'Elhage et al.', year: 2021, venue: 'Transformer Circuits Thread' }
    ]
  },
  {
    id: 'pl-attention',
    name: 'Attention Mechanisms',
    type: 'planet',
    galaxyId: 'gal-ai',
    parentId: 'sys-transformers',
    orbitRadius: 112,
    orbitAngleDeg: -40,
    summary: 'Content-addressable routing computing dynamic weighted aggregations across token representations.',
    deepNotes: [
      'Query-Key dot products form low-rank bilinear retrieval circuits capable of in-context induction heads.'
    ],
    importance: 'Enables arbitrary-range dependency routing without sequential recurrence bottlenecks.',
    importanceScore: 95,
    researchDate: '2026-11-22',
    tags: ['attention', 'induction', 'routing'],
    diagrams: [
      {
        id: 'd-att-1',
        title: 'Scaled Dot-Product Routing',
        kind: 'pathway',
        caption: 'Queries match keys under causal mask to mix value vectors.',
        nodes: ['Q · Kᵀ / √d', 'Causal Mask', 'Softmax', 'Weighted V Sum']
      }
    ],
    references: [
      { title: 'In-context Learning and Induction Heads', authors: 'Olsson et al.', year: 2022, venue: 'Anthropic' }
    ]
  },
  {
    id: 'mn-flashattn',
    name: 'FlashAttention',
    type: 'moon',
    galaxyId: 'gal-ai',
    parentId: 'pl-attention',
    orbitRadius: 48,
    orbitAngleDeg: 55,
    summary: 'IO-aware tiled attention algorithm computing exact softmax without materializing N×N matrices in HBM.',
    deepNotes: [
      'Uses online softmax rescaling inside on-chip SRAM to cut memory complexity from O(N²) to O(N).'
    ],
    importance: 'Made ultra-long context training and inference practical on modern GPU memory hierarchies.',
    importanceScore: 89,
    researchDate: '2026-10-15',
    tags: ['attention', 'gpu', 'sram', 'inference'],
    diagrams: [
      {
        id: 'd-fa-1',
        title: 'HBM ↔ SRAM Tiling Pipeline',
        kind: 'pathway',
        caption: 'Block-wise Q/K/V tiles stream through SRAM with fused online softmax.',
        nodes: ['HBM Tiles', 'On-Chip SRAM', 'Online Softmax', 'Fused Output Write']
      }
    ],
    references: [
      { title: 'FlashAttention: Fast and Memory-Efficient Exact Attention', authors: 'T. Dao et al.', year: 2022, venue: 'NeurIPS' }
    ]
  },
  {
    id: 'pl-mechinterp',
    name: 'Mechanistic Interpretability',
    type: 'planet',
    galaxyId: 'gal-ai',
    secondaryGalaxyIds: ['gal-neuro'],
    parentId: 'sys-transformers',
    orbitRadius: 120,
    orbitAngleDeg: 130,
    summary: 'Reverse-engineering neural weights into human-understandable features, circuits, and superposition geometry.',
    deepNotes: [
      'Sparse autoencoders decompose polysemantic neurons into monosemantic concept directions.',
      'Circuit tracing links input tokens through intermediate feature graphs to output logits.'
    ],
    importance: 'Essential for auditing reasoning reliability, deception detection, and scientific transparency.',
    importanceScore: 93,
    researchDate: '2026-12-20',
    tags: ['interpretability', 'superposition', 'alignment', 'circuits'],
    trending: true,
    diagrams: [
      {
        id: 'd-mi-1',
        title: 'Sparse Autoencoder Feature Extraction',
        kind: 'architecture',
        caption: 'Overcomplete sparse dictionary untangles superimposed residual activations.',
        nodes: ['Residual Activation', 'Wide Encoder', 'Top-K Sparsity', 'Monosemantic Features', 'Decoder']
      }
    ],
    references: [
      { title: 'Scaling Monosemanticity: Extracting Interpretable Features', authors: 'Templeton et al.', year: 2024, venue: 'Anthropic' }
    ]
  },
  {
    id: 'sys-reasoning',
    name: 'Test-Time Reasoning',
    type: 'solar_system',
    galaxyId: 'gal-ai',
    secondaryGalaxyIds: ['gal-math'],
    parentId: 'gal-ai',
    orbitRadius: 285,
    orbitAngleDeg: 35,
    summary: 'Scaling inference compute through latent search, self-verification, and structured tree exploration.',
    deepNotes: [
      'Reinforcement learning on verifiable math and code tasks induces spontaneous backtracking and hypothesis testing.',
      'Process reward models score intermediate reasoning steps rather than only final answers.'
    ],
    importance: 'Unlocks a second orthogonal scaling axis beyond pretraining parameter count.',
    importanceScore: 96,
    researchDate: '2026-12-26',
    tags: ['reasoning', 'inference', 'search', 'rl', 'verification'],
    trending: true,
    diagrams: [
      {
        id: 'd-ttr-1',
        title: 'Verifier-Guided Inference Search',
        kind: 'orbital',
        caption: 'Policy branches candidate trajectories while a verifier prunes inconsistent paths.',
        nodes: ['Prompt State', 'Branch Proposals', 'Process Verifier', 'Backtrack / Refine', 'Verified Proof']
      }
    ],
    references: [
      { title: 'Scaling LLM Test-Time Compute Optimally', authors: 'Snell et al.', year: 2024, venue: 'arXiv' }
    ]
  },
  {
    id: 'star-turing',
    name: 'Alan Turing',
    type: 'star',
    galaxyId: 'gal-ai',
    secondaryGalaxyIds: ['gal-math'],
    parentId: 'gal-ai',
    orbitRadius: 345,
    orbitAngleDeg: 118,
    summary: 'Formalized universal computation, undecidability, cryptanalysis, and biological morphogenesis.',
    deepNotes: [
      'Defined the Universal Turing Machine in 1936 and reaction-diffusion pattern formation in 1952.'
    ],
    importance: 'Laid the conceptual foundations of both theoretical computer science and machine intelligence.',
    importanceScore: 99,
    researchDate: '2026-08-05',
    tags: ['computation', 'logic', 'morphogenesis', 'proof'],
    diagrams: [
      {
        id: 'd-tur-1',
        title: 'Universal Computation Arc',
        kind: 'timeline',
        caption: 'From Entscheidungsproblem to stored-program machines and modern AI.',
        nodes: ['1936 Tape Machine', '1943 Cryptanalysis', '1950 Imitation Game', '1952 Morphogenesis']
      }
    ],
    references: [
      { title: 'On Computable Numbers', authors: 'A. M. Turing', year: 1936, venue: 'Proc. London Math. Soc.' }
    ]
  },

  // === NEUROSCIENCE & BIOLOGY ===
  {
    id: 'sys-plasticity',
    name: 'Cortical Predictive Coding',
    type: 'solar_system',
    galaxyId: 'gal-neuro',
    secondaryGalaxyIds: ['gal-ai'],
    parentId: 'gal-neuro',
    orbitRadius: 265,
    orbitAngleDeg: -135,
    summary: 'Hierarchical brain architecture minimizing prediction errors between top-down priors and sensory input.',
    deepNotes: [
      'Deep cortical layers project generative expectations downward while superficial layers transmit precision-weighted residuals upward.',
      'Local Hebbian and spike-timing-dependent plasticity approximate global credit assignment without weight transport.'
    ],
    importance: 'Unifies perception, attention, and motor control under a single biologically plausible principle.',
    importanceScore: 94,
    researchDate: '2026-12-03',
    tags: ['cortex', 'predictive', 'synapse', 'cognition', 'neural'],
    diagrams: [
      {
        id: 'd-pc-1',
        title: 'Bidirectional Cortical Hierarchy',
        kind: 'architecture',
        caption: 'Top-down predictions cancel expected sensory signals; only surprise propagates upward.',
        nodes: ['Sensory Input', 'Prediction Error (L2/3)', 'Higher Prior (L5/6)', 'Precision Weighting']
      }
    ],
    references: [
      { title: 'Predictive coding in the visual cortex', authors: 'R. P. N. Rao & D. H. Ballard', year: 1999, venue: 'Nature Neuroscience' }
    ]
  },
  {
    id: 'pl-ltp',
    name: 'Synaptic Plasticity',
    type: 'planet',
    galaxyId: 'gal-neuro',
    parentId: 'sys-plasticity',
    orbitRadius: 112,
    orbitAngleDeg: 20,
    summary: 'Activity-dependent strengthening and pruning of neural connections encoding long-term memory.',
    deepNotes: [
      'Coincident pre- and post-synaptic firing unblocks NMDA channels, triggering calcium-mediated AMPA insertion.'
    ],
    importance: 'Physical cellular substrate of learning, skill acquisition, and memory consolidation.',
    importanceScore: 91,
    researchDate: '2026-09-28',
    tags: ['synapse', 'ltp', 'memory', 'nmda'],
    diagrams: [
      {
        id: 'd-ltp-1',
        title: 'Ca²⁺-Triggered LTP Cascade',
        kind: 'pathway',
        caption: 'Coincidence detection drives structural dendritic spine enlargement.',
        nodes: ['Glutamate Release', 'NMDA Unblock', 'Ca²⁺ Influx', 'CaMKII Activation', 'AMPA Insertion']
      }
    ],
    references: [
      { title: 'A synaptic model of memory: long-term potentiation in the hippocampus', authors: 'T. Bliss & G. Collingridge', year: 1993, venue: 'Nature' }
    ]
  },
  {
    id: 'mn-nmda',
    name: 'NMDA Coincidence Gate',
    type: 'moon',
    galaxyId: 'gal-neuro',
    parentId: 'pl-ltp',
    orbitRadius: 46,
    orbitAngleDeg: -45,
    summary: 'Voltage- and ligand-gated ion channel requiring simultaneous glutamate binding and depolarization.',
    deepNotes: [
      'Extracellular Mg²⁺ ion acts as a physical molecular AND-gate implementing Hebbian coincidence detection.'
    ],
    importance: 'Molecular logic primitive connecting electrical timing to biochemical memory storage.',
    importanceScore: 84,
    researchDate: '2026-08-22',
    tags: ['nmda', 'synapse', 'biophysics'],
    diagrams: [
      {
        id: 'd-nmda-1',
        title: 'Molecular AND-Gate State',
        kind: 'orbital',
        caption: 'Both ligand and voltage relief are required to open calcium conductance.',
        nodes: ['Glutamate Bound', 'Depolarization', 'Mg²⁺ Expelled', 'Ca²⁺ Pore Open']
      }
    ],
    references: [
      { title: 'Magnesium gates glutamate-activated channels in mouse central neurones', authors: 'Nowak et al.', year: 1984, venue: 'Nature' }
    ]
  },
  {
    id: 'sys-folding',
    name: 'Protein Folding & Design',
    type: 'solar_system',
    galaxyId: 'gal-neuro',
    secondaryGalaxyIds: ['gal-ai', 'gal-physics'],
    parentId: 'gal-neuro',
    orbitRadius: 280,
    orbitAngleDeg: 50,
    summary: 'Predicting 3D biomolecular structures and designing de novo enzymes from amino-acid sequences.',
    deepNotes: [
      'Diffusion-based structure generators co-fold proteins, nucleic acids, and small-molecule ligands simultaneously.',
      'De novo binders now target previously undruggable intrinsically disordered interfaces.'
    ],
    importance: 'Transforms structural biology from years-long crystallography into programmable molecular engineering.',
    importanceScore: 97,
    researchDate: '2026-12-22',
    tags: ['folding', 'alphafold', 'genomics', 'diffusion', 'therapeutics'],
    trending: true,
    diagrams: [
      {
        id: 'd-pf-1',
        title: 'Sequence-to-Structure Co-Folding',
        kind: 'pathway',
        caption: 'Evolutionary MSA embeddings condition 3D atomic diffusion coordinates.',
        nodes: ['Primary Sequence', 'Pairformer Trunk', '3D Diffusion Module', 'Atom Coordinates', 'Binding Validation']
      }
    ],
    references: [
      { title: 'Accurate structure prediction of biomolecular interactions with AlphaFold 3', authors: 'Abramson et al.', year: 2024, venue: 'Nature' }
    ]
  },
  {
    id: 'star-crispr',
    name: 'CRISPR-Cas9 Editing',
    type: 'star',
    galaxyId: 'gal-neuro',
    parentId: 'gal-neuro',
    orbitRadius: 345,
    orbitAngleDeg: -45,
    summary: 'Programmable RNA-guided endonuclease system adapted from bacterial immunity for precision genome editing.',
    deepNotes: [
      'Base editors and prime editors rewrite single nucleotides without double-strand DNA breaks.'
    ],
    importance: 'Democratized targeted genetic intervention across medicine, agriculture, and functional genomics.',
    importanceScore: 96,
    researchDate: '2026-11-11',
    tags: ['crispr', 'genomics', 'dna', 'therapeutics'],
    diagrams: [
      {
        id: 'd-cr-1',
        title: 'RNA-Guided Target Recognition',
        kind: 'pathway',
        caption: 'Guide RNA hybridizes to complementary genomic locus adjacent to PAM motif.',
        nodes: ['sgRNA Loading', 'PAM Scanning', 'R-Loop Formation', 'Prime/Base Edit']
      }
    ],
    references: [
      { title: 'A programmable dual-RNA-guided DNA endonuclease', authors: 'Jinek, Chylinski, Fonfara, Hauer, Doudna, Charpentier', year: 2012, venue: 'Science' }
    ]
  },

  // === MATHEMATICS & LOGIC ===
  {
    id: 'sys-infotheory',
    name: 'Information Theory',
    type: 'solar_system',
    galaxyId: 'gal-math',
    secondaryGalaxyIds: ['gal-physics', 'gal-ai'],
    parentId: 'gal-math',
    orbitRadius: 235,
    orbitAngleDeg: -35,
    summary: 'Mathematical quantification of entropy, channel capacity, compression, and mutual information.',
    deepNotes: [
      'Shannon entropy unifies data compression limits with Boltzmann thermodynamic entropy and cross-entropy training losses.',
      'Kolmogorov complexity extends statistical entropy to algorithmic compressibility of individual objects.'
    ],
    importance: 'The hidden common language linking telecom, machine learning, black holes, and genetics.',
    importanceScore: 98,
    researchDate: '2026-11-30',
    tags: ['information', 'entropy', 'shannon', 'compression', 'coding'],
    trending: true,
    diagrams: [
      {
        id: 'd-it-1',
        title: 'Noisy Channel Coding Architecture',
        kind: 'pathway',
        caption: 'Source compression meets redundant channel coding to achieve error-free transmission below capacity C.',
        nodes: ['Source H(X)', 'Source Encoder', 'Channel Encoder', 'Noisy Medium', 'Decoder']
      }
    ],
    references: [
      { title: 'A Mathematical Theory of Communication', authors: 'C. E. Shannon', year: 1948, venue: 'Bell System Technical Journal' }
    ]
  },
  {
    id: 'sys-topology',
    name: 'Algebraic Topology',
    type: 'solar_system',
    galaxyId: 'gal-math',
    secondaryGalaxyIds: ['gal-materials', 'gal-physics'],
    parentId: 'gal-math',
    orbitRadius: 245,
    orbitAngleDeg: 145,
    summary: 'Study of global invariants preserved under continuous deformations via homology and homotopy groups.',
    deepNotes: [
      'Chern numbers classify quantized Hall conductance and edge-state protection in topological insulators.',
      'Persistent homology extracts multi-scale shape signatures from high-dimensional neural and biological data.'
    ],
    importance: 'Provides robust global invariants immune to local noise in physics and data geometry.',
    importanceScore: 93,
    researchDate: '2026-10-18',
    tags: ['topology', 'homology', 'invariants', 'geometry'],
    diagrams: [
      {
        id: 'd-top-1',
        title: 'Topological Invariant Pipeline',
        kind: 'architecture',
        caption: 'Spaces map functorially to algebraic groups that detect holes and twists.',
        nodes: ['Manifold M', 'Simplicial Complex', 'Chain Boundary ∂', 'Homology Hₙ(M)']
      }
    ],
    references: [
      { title: 'Algebraic Topology', authors: 'A. Hatcher', year: 2002, venue: 'Cambridge Univ. Press' }
    ]
  },
  {
    id: 'pl-category',
    name: 'Category Theory',
    type: 'planet',
    galaxyId: 'gal-math',
    secondaryGalaxyIds: ['gal-ai'],
    parentId: 'sys-topology',
    orbitRadius: 108,
    orbitAngleDeg: -60,
    summary: 'Meta-mathematical framework organizing structures by their morphisms, functors, and universal properties.',
    deepNotes: [
      'Natural transformations and adjunctions expose identical structural patterns across algebra, logic, and type systems.'
    ],
    importance: 'Acts as a Rosetta Stone translating theorems across disparate branches of mathematics and CS.',
    importanceScore: 89,
    researchDate: '2026-09-14',
    tags: ['category', 'functors', 'logic', 'types'],
    diagrams: [
      {
        id: 'd-cat-1',
        title: 'Functorial Translation Square',
        kind: 'orbital',
        caption: 'Natural transformation η commutes across functor mappings F and G.',
        nodes: ['Object A', 'F(A) → F(B)', 'Natural η', 'G(A) → G(B)']
      }
    ],
    references: [
      { title: 'Categories for the Working Mathematician', authors: 'S. Mac Lane', year: 1971, venue: 'Springer' }
    ]
  },
  {
    id: 'star-shannon',
    name: 'Claude Shannon',
    type: 'star',
    galaxyId: 'gal-math',
    secondaryGalaxyIds: ['gal-ai'],
    parentId: 'gal-math',
    orbitRadius: 315,
    orbitAngleDeg: -115,
    summary: 'Architect of digital switching logic and mathematical information theory.',
    deepNotes: [
      'Demonstrated Boolean algebra could synthesize arbitrary relay circuits in his 1937 master thesis.'
    ],
    importance: 'Defined the bit and established the exact theoretical limits of all digital communication.',
    importanceScore: 98,
    researchDate: '2026-07-12',
    tags: ['shannon', 'information', 'entropy', 'logic'],
    diagrams: [
      {
        id: 'd-sh-1',
        title: 'Information Age Milestones',
        kind: 'timeline',
        caption: 'Two foundational papers created both digital hardware and communication theory.',
        nodes: ['1937 Relay Circuits', '1948 Entropy & Bit', '1949 Secrecy Systems', '1950 Chess Program']
      }
    ],
    references: [
      { title: 'A Symbolic Analysis of Relay and Switching Circuits', authors: 'C. E. Shannon', year: 1938, venue: 'Trans. AIEE' }
    ]
  },

  // === MATERIALS & ENERGY ===
  {
    id: 'sys-supercond',
    name: 'Topological & High-Tc Superconductors',
    type: 'solar_system',
    galaxyId: 'gal-materials',
    secondaryGalaxyIds: ['gal-physics', 'gal-math'],
    parentId: 'gal-materials',
    orbitRadius: 270,
    orbitAngleDeg: -30,
    summary: 'Macroscopic quantum phases exhibiting zero electrical resistance, Meissner expulsion, and protected edge modes.',
    deepNotes: [
      'High-temperature REBCO tapes enable compact high-field magnets exceeding 20 Tesla for fusion tokamaks.',
      'Moiré twisted bilayer graphene reveals tunable flat-band correlated superconductivity.'
    ],
    importance: 'Unlocks lossless power grids, compact fusion magnets, and topologically protected qubits.',
    importanceScore: 95,
    researchDate: '2026-12-19',
    tags: ['superconductor', 'topological', 'graphene', 'quantum', 'magnets'],
    trending: true,
    diagrams: [
      {
        id: 'd-sc-1',
        title: 'Cooper Pair Condensate Transition',
        kind: 'pathway',
        caption: 'Fermionic electrons pair into a phase-coherent macroscopic condensate below Tc.',
        nodes: ['Normal Metal', 'Phonon/Spin Coupling', 'Cooper Pairs', 'Phase Coherence', 'Zero Resistance']
      }
    ],
    references: [
      { title: 'Unconventional superconductivity in magic-angle graphene superlattices', authors: 'Y. Cao et al.', year: 2018, venue: 'Nature' }
    ]
  },
  {
    id: 'pl-fusion',
    name: 'Magnetic Confinement Fusion',
    type: 'planet',
    galaxyId: 'gal-materials',
    secondaryGalaxyIds: ['gal-physics'],
    parentId: 'sys-supercond',
    orbitRadius: 118,
    orbitAngleDeg: 145,
    summary: 'Sustaining deuterium-tritium burning plasmas inside toroidal high-field superconducting cages.',
    deepNotes: [
      'Stellarators and compact high-field tokamaks pair AI plasma-shape control with HTS magnets to suppress edge instabilities.'
    ],
    importance: 'Candidate for dispatchable, carbon-free baseload energy with virtually limitless fuel.',
    importanceScore: 94,
    researchDate: '2026-12-05',
    tags: ['fusion', 'plasma', 'magnets', 'energy'],
    diagrams: [
      {
        id: 'd-fus-1',
        title: 'Closed-Loop Plasma Confinement',
        kind: 'orbital',
        caption: 'Magnetic coils and neural feedback stabilize 150M °C plasma core.',
        nodes: ['HTS Toroidal Coils', 'D-T Plasma Core', 'Divertor Exhaust', 'Neural Control Loop']
      }
    ],
    references: [
      { title: 'Magnetic control of tokamak plasmas through deep reinforcement learning', authors: 'Degrave et al.', year: 2022, venue: 'Nature' }
    ]
  },
  {
    id: 'sys-photonics',
    name: 'Silicon Photonics',
    type: 'solar_system',
    galaxyId: 'gal-materials',
    secondaryGalaxyIds: ['gal-ai'],
    parentId: 'gal-materials',
    orbitRadius: 275,
    orbitAngleDeg: 140,
    summary: 'Integrating optical waveguides, modulators, and wavelength-division interconnects onto CMOS wafers.',
    deepNotes: [
      'Co-packaged optical interconnects slash energy-per-bit by an order of magnitude across AI datacenter fabrics.'
    ],
    importance: 'Breaks the copper interconnect energy wall scaling next-generation compute clusters.',
    importanceScore: 90,
    researchDate: '2026-11-16',
    tags: ['photonics', 'interconnect', 'silicon', 'inference'],
    diagrams: [
      {
        id: 'd-ph-1',
        title: 'Co-Packaged Optical Fabric',
        kind: 'pathway',
        caption: 'Laser comb feeds microring modulators directly adjacent to compute dies.',
        nodes: ['Comb Laser', 'Microring Modulator', 'Silicon Waveguide', 'Photodetector']
      }
    ],
    references: [
      { title: 'Silicon photonics for optical interconnects', authors: 'R. Soref', year: 2018, venue: 'IEEE JSTQE' }
    ]
  },

  // === CIVILIZATION & SYSTEMS ===
  {
    id: 'sys-epistemology',
    name: 'Scientific Institutions & Peer Networks',
    type: 'solar_system',
    galaxyId: 'gal-history',
    secondaryGalaxyIds: ['gal-ai'],
    parentId: 'gal-history',
    orbitRadius: 260,
    orbitAngleDeg: -130,
    summary: 'Evolution of knowledge-verification systems from ancient libraries and royal societies to open preprints.',
    deepNotes: [
      'Citation graphs exhibit small-world clustering where interdisciplinary bridges produce disproportionate breakthroughs.'
    ],
    importance: 'Governs how reliably humanity filters signal from noise and compounds discoveries across generations.',
    importanceScore: 92,
    researchDate: '2026-11-08',
    tags: ['epistemology', 'networks', 'printing', 'science'],
    diagrams: [
      {
        id: 'd-ep-1',
        title: 'Epistemic Throughput Eras',
        kind: 'timeline',
        caption: 'Each media substrate drop in replication cost triggered an exponential jump in scientific coordination.',
        nodes: ['Manuscripts', 'Printing Press', 'Journal Societies', 'Digital Preprints', 'AI-Assisted Synthesis']
      }
    ],
    references: [
      { title: 'The Structure of Scientific Revolutions', authors: 'T. S. Kuhn', year: 1962, venue: 'Univ. of Chicago Press' }
    ]
  },
  {
    id: 'pl-silkroad',
    name: 'Silk Road Knowledge Corridors',
    type: 'planet',
    galaxyId: 'gal-history',
    parentId: 'sys-epistemology',
    orbitRadius: 112,
    orbitAngleDeg: 40,
    summary: 'Trans-Eurasian trade arteries transmitting papermaking, algebra, optics, and metallurgy.',
    deepNotes: [
      'Caravanserai hubs functioned as asynchronous cultural routers linking Samarkand, Baghdad, Chang-an, and Venice.'
    ],
    importance: 'Demonstrates that long-range network topology accelerates technological synthesis more than isolation.',
    importanceScore: 88,
    researchDate: '2026-09-04',
    tags: ['trade', 'networks', 'optics', 'algebra'],
    diagrams: [
      {
        id: 'd-sr-1',
        title: 'Eurasian Knowledge Relay',
        kind: 'pathway',
        caption: 'Ideas compounded through translation movements at multi-civilization hubs.',
        nodes: ['Chang-an (Paper)', 'Samarkand', 'Baghdad (Algebra)', 'Toledo & Venice']
      }
    ],
    references: [
      { title: 'The Silk Roads: A New History of the World', authors: 'P. Frankopan', year: 2015, venue: 'Bloomsbury' }
    ]
  },
  {
    id: 'sys-complexity',
    name: 'Complex Adaptive Systems',
    type: 'solar_system',
    galaxyId: 'gal-history',
    secondaryGalaxyIds: ['gal-math', 'gal-neuro'],
    parentId: 'gal-history',
    orbitRadius: 270,
    orbitAngleDeg: 35,
    summary: 'Emergent macroscopic order arising from decentralized agents following local feedback rules.',
    deepNotes: [
      'Phase transitions, power-law cascades, and resilience thresholds recur across ecosystems, cities, and markets.'
    ],
    importance: 'Provides formal tools for steering climate, financial, and socio-technical stability.',
    importanceScore: 91,
    researchDate: '2026-12-01',
    tags: ['complexity', 'networks', 'emergence', 'governance'],
    diagrams: [
      {
        id: 'd-cas-1',
        title: 'Micro-to-Macro Emergence Loop',
        kind: 'orbital',
        caption: 'Local agent interactions generate global patterns that constrain subsequent agent behavior.',
        nodes: ['Local Agents', 'Network Topology', 'Emergent Order', 'Downward Feedback']
      }
    ],
    references: [
      { title: 'Complexity: A Guided Tour', authors: 'M. Mitchell', year: 2009, venue: 'Oxford Univ. Press' }
    ]
  }
];

const CROSS_GALAXY_LINKS: Array<{ source: string; target: string; label: string; strength: number }> = [
  { source: 'sys-infotheory', target: 'sys-relativity', label: 'Bekenstein-Shannon Entropy', strength: 0.92 },
  { source: 'sys-infotheory', target: 'sys-transformers', label: 'Cross-Entropy & Scaling', strength: 0.95 },
  { source: 'sys-transformers', target: 'sys-plasticity', label: 'Predictive Representations', strength: 0.88 },
  { source: 'pl-mechinterp', target: 'sys-plasticity', label: 'Sparse Cortical Coding', strength: 0.84 },
  { source: 'sys-folding', target: 'sys-transformers', label: 'Pairformer & Diffusion', strength: 0.94 },
  { source: 'sys-topology', target: 'sys-supercond', label: 'Chern Protected Phases', strength: 0.91 },
  { source: 'pl-qec', target: 'sys-topology', label: 'Surface Code Homology', strength: 0.89 },
  { source: 'pl-qec', target: 'sys-transformers', label: 'Neural Syndrome Decoders', strength: 0.82 },
  { source: 'sys-photonics', target: 'sys-transformers', label: 'Optical Compute Fabrics', strength: 0.86 },
  { source: 'pl-fusion', target: 'sys-reasoning', label: 'RL Plasma Control', strength: 0.80 },
  { source: 'sys-complexity', target: 'sys-plasticity', label: 'Self-Organized Criticality', strength: 0.83 },
  { source: 'sys-epistemology', target: 'sys-reasoning', label: 'Automated Verification', strength: 0.85 },
  { source: 'star-noether', target: 'sys-topology', label: 'Invariants & Symmetry', strength: 0.90 },
  { source: 'star-turing', target: 'star-shannon', label: 'Foundations of Bits & Compute', strength: 0.95 },
  { source: 'pl-holography', target: 'pl-qec', label: 'Holographic Error Codes', strength: 0.87 }
];

// Deterministic PRNG (Mulberry32) for reproducible deep-field procedural nodes
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROCEDURAL_LEXICON: Record<string, { prefixes: string[]; nouns: string[]; suffixes: string[] }> = {
  'gal-physics': {
    prefixes: ['Gauge', 'Chiral', 'Quantum', 'Relativistic', 'Casimir', 'Floquet', 'Planck', 'Baryonic', 'Dirac', 'Weyl', 'Torsion', 'Axion'],
    nouns: ['Vacuum', 'Interferometry', 'Condensate', 'Metric', 'Field', 'Horizon', 'Lattice', 'Tunneling', 'Spectroscopy', 'Anomaly'],
    suffixes: ['Dynamics', 'Duality', 'Symmetry', 'Scattering', 'Spectrum', 'Bounds', 'Fluctuations']
  },
  'gal-ai': {
    prefixes: ['Sparse', 'Latent', 'Causal', 'Multimodal', 'Speculative', 'Contrastive', 'Hierarchical', 'Bayesian', 'Symbolic', 'Recurrent', 'Neural', 'Adversarial'],
    nouns: ['Routing', 'Distillation', 'Quantization', 'Circuit', 'Embedding', 'Alignment', 'Verifier', 'Tokenizer', 'Memory', 'Policy'],
    suffixes: ['Scaling', 'Dynamics', 'Geometry', 'Optimization', 'Induction', 'Compression', 'Priors']
  },
  'gal-neuro': {
    prefixes: ['Cortical', 'Dendritic', 'Epigenetic', 'Ribosomal', 'Connectomic', 'Optogenetic', 'Allosteric', 'Mitochondrial', 'Glial', 'Proteomic', 'Hippocampal', 'Synaptic'],
    nouns: ['Oscillation', 'Pathway', 'Motif', 'Plasticity', 'Receptor', 'Folding', 'Transcription', 'Atlas', 'Homeostasis', 'Signaling'],
    suffixes: ['Cascade', 'Kinetics', 'Network', 'Encoding', 'Regulation', 'Architecture', 'Dynamics']
  },
  'gal-math': {
    prefixes: ['Homological', 'Spectral', 'Symplectic', 'Modular', 'Stochastic', 'Non-Abelian', 'Combinatorial', 'Riemannian', 'Functorial', 'Algorithmic', 'Harmonic', 'Convex'],
    nouns: ['Manifold', 'Invariant', 'Cohomology', 'Sheaf', 'Measure', 'Polytope', 'Operator', 'Lattice', 'Fibration', 'Entropy'],
    suffixes: ['Theorem', 'Duality', 'Space', 'Bounds', 'Spectrum', 'Decomposition', 'Flow']
  },
  'gal-materials': {
    prefixes: ['Moiré', 'Perovskite', 'Photonic', 'Solid-State', 'Superconducting', 'Metamaterial', 'Graphene', 'Spintronic', 'Cryogenic', 'Nanoporous', 'Plasmonic', 'Piezoelectric'],
    nouns: ['Heterostructure', 'Waveguide', 'Electrolyte', 'Junction', 'Phonon', 'Cavity', 'Substrate', 'Membrane', 'Magnet', 'Crystal'],
    suffixes: ['Synthesis', 'Transport', 'Confinement', 'Interface', 'Fabric', 'Efficiency', 'Stability']
  },
  'gal-history': {
    prefixes: ['Maritime', 'Epistemic', 'Monetary', 'Archival', 'Urban', 'Agrarian', 'Institutional', 'Diplomatic', 'Cartographic', 'Industrial', 'Civic', 'Polycentric'],
    nouns: ['Guild', 'Corridor', 'Ledger', 'Protocol', 'Commons', 'Alliance', 'Observatory', 'Codex', 'Infrastructure', 'Exchange'],
    suffixes: ['Diffusion', 'Resilience', 'Governance', 'Transition', 'Equilibrium', 'Topology', 'Evolution']
  }
};

const DIAGRAM_KINDS: DiagramKind[] = ['architecture', 'orbital', 'pathway', 'timeline'];

export function buildInitialUniverse(
  density: 'curated' | 'expanded' | 'deep_field' = 'expanded'
): { nodes: CelestialNode[]; edges: CelestialEdge[] } {
  const nodes: CelestialNode[] = [];
  const edges: CelestialEdge[] = [];
  const nodeMap = new Map<string, CelestialNode>();

  // 1. Galaxies
  for (const g of GALAXY_SEEDS) {
    const node: CelestialNode = {
      id: g.id,
      name: g.name,
      type: 'galaxy',
      galaxyId: g.id,
      parentId: null,
      x: g.x,
      y: g.y,
      radius: 44,
      color: g.color,
      glowColor: g.glowColor,
      category: g.name,
      summary: g.summary,
      deepNotes: [
        `${g.name} anchors a major domain cluster in the Knowledge Universe, radiating orbital solar systems and cross-galaxy research filaments.`,
        'Zoom into this sector to inspect constituent solar systems, planets, moons, and landmark discovery stars.'
      ],
      importance: g.importance,
      importanceScore: 100,
      researchDate: '2026-12-28',
      tags: g.tags,
      diagrams: [
        {
          id: `diag-${g.id}`,
          title: `${g.name} Sector Hierarchy`,
          kind: 'orbital',
          caption: 'Macro subject core organizing major topics, subtopics, and discovery stars.',
          nodes: [g.name, 'Solar Systems', 'Subtopic Planets', 'Concept Moons', 'Cross-Galaxy Links']
        }
      ],
      references: [
        { title: `${g.name}: Structural Synthesis Compendium`, authors: 'Astralis Editorial Archive', year: 2026, venue: 'Universe Atlas' }
      ]
    };
    nodes.push(node);
    nodeMap.set(node.id, node);
  }

  // 2. Curated topics (ordered parents before children)
  for (const t of CURATED_TOPICS) {
    const parent = nodeMap.get(t.parentId);
    const galaxy = nodeMap.get(t.galaxyId);
    if (!parent || !galaxy) continue;
    const rad = (t.orbitAngleDeg * Math.PI) / 180;
    const x = parent.x + Math.cos(rad) * t.orbitRadius;
    const y = parent.y + Math.sin(rad) * t.orbitRadius;
    const radius =
      t.type === 'solar_system' ? 19 :
      t.type === 'planet' ? 10.5 :
      t.type === 'star' ? 11.5 : 6.2;

    const color = t.type === 'star' ? '#fcd34d' : galaxy.color;
    const glowColor = t.type === 'star' ? '#f59e0b' : galaxy.glowColor;

    const node: CelestialNode = {
      id: t.id,
      name: t.name,
      type: t.type,
      galaxyId: t.galaxyId,
      secondaryGalaxyIds: t.secondaryGalaxyIds,
      parentId: t.parentId,
      x,
      y,
      orbitRadius: t.orbitRadius,
      orbitAngle: rad,
      radius,
      color,
      glowColor,
      category: galaxy.name,
      summary: t.summary,
      deepNotes: t.deepNotes,
      importance: t.importance,
      importanceScore: t.importanceScore,
      researchDate: t.researchDate,
      tags: t.tags,
      diagrams: t.diagrams,
      references: t.references,
      trending: t.trending
    };
    nodes.push(node);
    nodeMap.set(node.id, node);

    edges.push({
      id: `e-orb-${parent.id}-${node.id}`,
      source: parent.id,
      target: node.id,
      kind: 'orbital',
      strength: t.type === 'solar_system' ? 0.65 : 0.45
    });
  }

  // 3. Curated Cross-Galaxy Links
  for (const link of CROSS_GALAXY_LINKS) {
    if (nodeMap.has(link.source) && nodeMap.has(link.target)) {
      edges.push({
        id: `e-cross-${link.source}-${link.target}`,
        source: link.source,
        target: link.target,
        kind: 'cross_galaxy',
        label: link.label,
        strength: link.strength
      });
    }
  }

  // 4. Deterministic Procedural Deep-Field Expansion (tests thousands-of-nodes LOD smoothly)
  const targetSystemsPerGalaxy =
    density === 'curated' ? 0 :
    density === 'expanded' ? 14 : 32;
  const planetsPerSystem =
    density === 'curated' ? 0 :
    density === 'expanded' ? 5 : 6;
  const moonsPerPlanet =
    density === 'curated' ? 0 :
    density === 'expanded' ? 2 : 2;

  if (targetSystemsPerGalaxy > 0) {
    const rand = mulberry32(20261230);
    const usedNames = new Set(nodes.map((n) => n.name.toLowerCase()));
    const proceduralSystemsByGalaxy = new Map<string, string[]>();

    for (const g of GALAXY_SEEDS) {
      const lex = PROCEDURAL_LEXICON[g.id];
      const sysIds: string[] = [];

      for (let s = 0; s < targetSystemsPerGalaxy; s++) {
        const ring = s < 7 ? 380 + rand() * 145 : 535 + rand() * 210;
        const angle = (s / targetSystemsPerGalaxy) * Math.PI * 2 + (rand() - 0.5) * 0.32;
        const sx = g.x + Math.cos(angle) * ring;
        const sy = g.y + Math.sin(angle) * ring;

        const name = pickUniqueName(lex.prefixes, lex.nouns, lex.suffixes, rand, usedNames);
        const sysId = `p-sys-${g.id}-${s}`;
        const isStar = s % 6 === 0;
        const sysType: CelestialType = isStar ? 'star' : 'solar_system';
        const sysNode: CelestialNode = {
          id: sysId,
          name,
          type: sysType,
          galaxyId: g.id,
          parentId: g.id,
          x: sx,
          y: sy,
          orbitRadius: ring,
          orbitAngle: angle,
          radius: isStar ? 9.5 : 13.5,
          color: isStar ? '#fcd34d' : g.color,
          glowColor: isStar ? '#f59e0b' : g.glowColor,
          category: g.name,
          summary: `Active research cluster examining ${name.toLowerCase()} within ${g.name.toLowerCase()}.`,
          deepNotes: [
            `Synthesizes experimental measurements and formal models governing ${name.toLowerCase()}.`,
            `Maintains structural links across adjacent ${g.name.toLowerCase()} subsystems and cross-disciplinary bridges.`
          ],
          importance: `Advances predictive precision and theoretical coverage in ${g.name}.`,
          importanceScore: Math.round(62 + rand() * 28),
          researchDate: `2026-${String(1 + Math.floor(rand() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rand() * 27)).padStart(2, '0')}`,
          tags: [g.tags[s % g.tags.length], name.split(' ')[0].toLowerCase(), name.split(' ')[1]?.toLowerCase() ?? 'research'],
          diagrams: [
            {
              id: `d-${sysId}`,
              title: `${name} Structural Map`,
              kind: DIAGRAM_KINDS[s % DIAGRAM_KINDS.length],
              caption: `Key conceptual stages and dependencies inside ${name}.`,
              nodes: ['Boundary Prior', name.split(' ')[0], 'Coupled Mechanism', 'Empirical Observable']
            }
          ],
          references: [
            {
              title: `Foundations and Recent Advances in ${name}`,
              authors: 'Astralis Research Index',
              year: 2025 + Math.floor(rand() * 2),
              venue: `${g.name} Quarterly`
            }
          ],
          isProcedural: true
        };
        nodes.push(sysNode);
        nodeMap.set(sysId, sysNode);
        sysIds.push(sysId);

        edges.push({
          id: `e-p-${g.id}-${sysId}`,
          source: g.id,
          target: sysId,
          kind: 'orbital',
          strength: 0.34
        });

        if (isStar) continue;

        for (let p = 0; p < planetsPerSystem; p++) {
          const pRadius = 56 + p * 16 + rand() * 12;
          const pAngle = (p / planetsPerSystem) * Math.PI * 2 + rand() * 0.5;
          const px = sx + Math.cos(pAngle) * pRadius;
          const py = sy + Math.sin(pAngle) * pRadius;
          const pName = pickUniqueName(lex.prefixes, lex.nouns, lex.suffixes, rand, usedNames);
          const pId = `p-pl-${g.id}-${s}-${p}`;

          const pNode: CelestialNode = {
            id: pId,
            name: pName,
            type: 'planet',
            galaxyId: g.id,
            parentId: sysId,
            x: px,
            y: py,
            orbitRadius: pRadius,
            orbitAngle: pAngle,
            radius: 7.4,
            color: g.color,
            glowColor: g.glowColor,
            category: g.name,
            summary: `Subtopic of ${name} focusing on ${pName.toLowerCase()} regimes and constraints.`,
            deepNotes: [
              `Investigates boundary behavior and empirical scaling laws inside ${name}.`
            ],
            importance: `Refines quantitative models for ${name}.`,
            importanceScore: Math.round(48 + rand() * 34),
            researchDate: `2026-${String(1 + Math.floor(rand() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rand() * 27)).padStart(2, '0')}`,
            tags: [g.tags[(s + p) % g.tags.length], pName.split(' ')[0].toLowerCase()],
            diagrams: [
              {
                id: `d-${pId}`,
                title: `${pName} Mechanism`,
                kind: DIAGRAM_KINDS[(s + p) % DIAGRAM_KINDS.length],
                caption: `Sub-cluster schematic anchored to ${name}.`,
                nodes: [name.split(' ')[0], pName.split(' ')[0], 'Coupling', 'Readout']
              }
            ],
            references: [
              { title: `${pName}: Methods & Benchmarks`, authors: 'Domain Working Group', year: 2026, venue: 'Open Archive' }
            ],
            isProcedural: true
          };
          nodes.push(pNode);
          nodeMap.set(pId, pNode);

          edges.push({
            id: `e-p-${sysId}-${pId}`,
            source: sysId,
            target: pId,
            kind: 'orbital',
            strength: 0.28
          });

          for (let m = 0; m < moonsPerPlanet; m++) {
            const mRadius = 22 + m * 10 + rand() * 6;
            const mAngle = (m / Math.max(1, moonsPerPlanet)) * Math.PI * 2 + rand() * 0.9;
            const mx = px + Math.cos(mAngle) * mRadius;
            const my = py + Math.sin(mAngle) * mRadius;
            const mName = pickUniqueName(lex.prefixes, lex.nouns, lex.suffixes, rand, usedNames);
            const mId = `p-mn-${g.id}-${s}-${p}-${m}`;

            const mNode: CelestialNode = {
              id: mId,
              name: mName,
              type: 'moon',
              galaxyId: g.id,
              parentId: pId,
              x: mx,
              y: my,
              orbitRadius: mRadius,
              orbitAngle: mAngle,
              radius: 4.1,
              color: '#cbd5e1',
              glowColor: g.glowColor,
              category: g.name,
              summary: `Specific technical concept within ${pName} detailing ${mName.toLowerCase()}.`,
              deepNotes: [`Micro-level mechanism supporting ${pName} inside ${name}.`],
              importance: `Provides fine-grained operational detail for ${pName}.`,
              importanceScore: Math.round(35 + rand() * 30),
              researchDate: '2026-10-10',
              tags: [g.tags[(s + m) % g.tags.length]],
              diagrams: [],
              references: [
                { title: `Technical Note on ${mName}`, authors: 'Research Registry', year: 2026, venue: 'Field Notes' }
              ],
              isProcedural: true
            };
            nodes.push(mNode);
            nodeMap.set(mId, mNode);

            edges.push({
              id: `e-p-${pId}-${mId}`,
              source: pId,
              target: mId,
              kind: 'orbital',
              strength: 0.22
            });
          }
        }
      }
      proceduralSystemsByGalaxy.set(g.id, sysIds);
    }

    // Add sparse procedural cross-galaxy conceptual filaments
    const galaxyIds = GALAXY_SEEDS.map((g) => g.id);
    for (let i = 0; i < galaxyIds.length; i++) {
      const aList = proceduralSystemsByGalaxy.get(galaxyIds[i]) ?? [];
      const bList = proceduralSystemsByGalaxy.get(galaxyIds[(i + 1) % galaxyIds.length]) ?? [];
      const count = Math.min(3, aList.length, bList.length);
      for (let k = 0; k < count; k++) {
        const src = aList[(k * 3) % aList.length];
        const dst = bList[(k * 4 + 1) % bList.length];
        edges.push({
          id: `e-pcross-${src}-${dst}`,
          source: src,
          target: dst,
          kind: 'cross_galaxy',
          label: 'Interdisciplinary Bridge',
          strength: 0.48
        });
      }
    }
  }

  assignLearningOrder(nodes);
  return { nodes, edges };
}

/**
 * Assigns deterministic 1-based study order (`orderIndex` and hierarchical `orderPath`
 * like "1", "1.1", "1.2") to every solar system, planet, moon, and star within its parent
 * so learners immediately see the optimal foundational-to-advanced sequence.
 */
function assignLearningOrder(nodes: CelestialNode[]): void {
  const byParent = new Map<string, CelestialNode[]>();
  const nodeMap = new Map<string, CelestialNode>();
  for (const n of nodes) {
    nodeMap.set(n.id, n);
    if (n.parentId) {
      let list = byParent.get(n.parentId);
      if (!list) {
        list = [];
        byParent.set(n.parentId, list);
      }
      list.push(n);
    }
  }

  const tierPriority: Record<CelestialType, number> = {
    galaxy: 0,
    solar_system: 1,
    planet: 2,
    moon: 3,
    star: 4
  };

  // Traverse top-down: galaxies -> solar systems -> planets -> moons
  const galaxies = nodes.filter((n) => n.type === 'galaxy');
  const queue: CelestialNode[] = [...galaxies];

  while (queue.length > 0) {
    const parent = queue.shift()!;
    const children = byParent.get(parent.id);
    if (!children || children.length === 0) continue;

    // Curated foundational topics first (by highest importanceScore), then procedural topics
    children.sort((a, b) => {
      if (Boolean(a.isProcedural) !== Boolean(b.isProcedural)) {
        return a.isProcedural ? 1 : -1;
      }
      if (tierPriority[a.type] !== tierPriority[b.type]) {
        return tierPriority[a.type] - tierPriority[b.type];
      }
      return b.importanceScore - a.importanceScore;
    });

    children.forEach((child, idx) => {
      const num = idx + 1;
      child.orderIndex = num;
      child.orderPath = parent.orderPath ? `${parent.orderPath}.${num}` : `${num}`;
      queue.push(child);
    });
  }
}

function pickUniqueName(
  prefixes: string[],
  nouns: string[],
  suffixes: string[],
  rand: () => number,
  used: Set<string>
): string {
  for (let attempt = 0; attempt < 25; attempt++) {
    const p = prefixes[Math.floor(rand() * prefixes.length)];
    const n = nouns[Math.floor(rand() * nouns.length)];
    const useSuffix = rand() > 0.45;
    const s = suffixes[Math.floor(rand() * suffixes.length)];
    const candidate = useSuffix ? `${p} ${n} ${s}` : `${p} ${n}`;
    if (!used.has(candidate.toLowerCase())) {
      used.add(candidate.toLowerCase());
      return candidate;
    }
  }
  const fallback = `${prefixes[Math.floor(rand() * prefixes.length)]} ${nouns[Math.floor(rand() * nouns.length)]} ${Math.floor(10 + rand() * 89)}`;
  used.add(fallback.toLowerCase());
  return fallback;
}

export const HOTWORD_TOPICS: Array<{ label: string; nodeId: string; pulseTag: string }> = [
  { label: 'Test-Time Reasoning', nodeId: 'sys-reasoning', pulseTag: 'Inference Scaling' },
  { label: 'Quantum Error Correction', nodeId: 'pl-qec', pulseTag: 'Sub-Threshold' },
  { label: 'Mechanistic Interp.', nodeId: 'pl-mechinterp', pulseTag: 'Sparse Features' },
  { label: 'Protein Co-Folding', nodeId: 'sys-folding', pulseTag: 'De Novo Bio' },
  { label: 'High-Tc Superconductors', nodeId: 'sys-supercond', pulseTag: '20T Magnets' },
  { label: 'Information Theory', nodeId: 'sys-infotheory', pulseTag: 'Cross-Domain Hub' }
];
