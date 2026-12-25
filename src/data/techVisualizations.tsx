import type { ProductLayer } from '../components/ui/exploded-layers-landing';
import type { OrbLook } from '../components/ui/thinking-orbs';

export type TechVizDomain = 'all' | 'ai' | 'data' | 'systems';

export interface TechVisualizationItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  domain: Exclude<TechVizDomain, 'all'>;
  domainLabel: string;
  accent: 'crimson' | 'electric';
  orb: OrbLook;
  orbLabel: string;
  howItWorks: string;
  realWorld: string;
  specs: { label: string; value: string }[];
  layers: ProductLayer[];
}

const CRIMSON = '#e62429';
const ELECTRIC = '#1e6bff';
const SLATE_DARK = '#161b29';
const SLATE_MID = '#252d42';
const PAPER_LIGHT = '#e8edf8';

const mkMeshFace = (accent: string) => (
  <svg viewBox="0 0 100 100" className="size-full">
    <path
      d="M15 25 L50 18 L85 28 L72 72 L30 78 Z"
      fill="none"
      stroke={accent}
      strokeWidth="2.2"
      strokeOpacity="0.85"
    />
    <path d="M15 25 L72 72 M50 18 L30 78 M85 28 L30 78" stroke="#f5f7ff" strokeWidth="1" strokeOpacity="0.3" />
    {[
      [15, 25],
      [50, 18],
      [85, 28],
      [72, 72],
      [30, 78],
      [50, 48],
    ].map(([cx, cy]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" fill={accent} stroke="#f5f7ff" strokeWidth="1.2" />
    ))}
  </svg>
);

const mkGridFace = (color: string) => (
  <svg viewBox="0 0 100 100" className="size-full">
    {[20, 40, 60, 80].map((p) => (
      <g key={p}>
        <line x1={p} y1="10" x2={p} y2="90" stroke={color} strokeWidth="1.1" strokeOpacity="0.4" />
        <line x1="10" y1={p} x2="90" y2={p} stroke={color} strokeWidth="1.1" strokeOpacity="0.4" />
      </g>
    ))}
    <rect x="28" y="28" width="44" height="44" rx="4" fill="none" stroke={color} strokeWidth="2.2" />
    <circle cx="50" cy="50" r="8" fill={color} />
  </svg>
);

const mkCircuitFace = (trace: string) => (
  <svg viewBox="0 0 100 100" className="size-full">
    <path
      d="M12 24 H42 V42 H70 M14 66 H34 V82 H64 M86 22 V48 H66 M84 72 H58 V90"
      fill="none"
      stroke={trace}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <rect x="40" y="42" width="22" height="16" rx="2" fill="#07090f" stroke={trace} strokeWidth="1.5" />
    <circle cx="22" cy="78" r="5" fill={trace} />
    <circle cx="80" cy="22" r="4" fill="#f5f7ff" />
  </svg>
);

const mkBarFace = (bar: string) => (
  <svg viewBox="0 0 100 100" className="size-full">
    {[18, 36, 54, 72].map((y, idx) => (
      <g key={y}>
        <rect x="14" y={y} width={70 - idx * 11} height="10" rx="5" fill={bar} fillOpacity={0.95 - idx * 0.16} />
        <circle cx="86" cy={y + 5} r="3" fill="#f5f7ff" fillOpacity="0.55" />
      </g>
    ))}
  </svg>
);

export const TECH_VISUALIZATIONS: TechVisualizationItem[] = [
  {
    id: 'neural-networks',
    index: '01',
    title: 'AI Neural Networks',
    tagline: '3D neurons connecting and processing information.',
    domain: 'ai',
    domainLabel: 'AI & Models',
    accent: 'crimson',
    orb: { state: 'reasoning', variant: 'twins' },
    orbLabel: 'reasoning · twins',
    howItWorks:
      'Artificial neurons sit in stacked layers connected by weighted synapses. Each input value is multiplied by its weight, summed with bias, and fired through an activation function so complex patterns emerge from simple math.',
    realWorld: 'Speech recognition, medical imaging diagnostics, and personalized content feeds.',
    specs: [
      { label: 'Core Operation', value: 'y = σ(W · x + b)' },
      { label: 'Signal Flow', value: 'Forward + Backprop' },
    ],
    layers: [
      { name: 'Output Logits', text: 'Final confidence scores mapped to real predictions.', color: CRIMSON, height: 14, face: mkBarFace('#ffd2d4') },
      { name: 'Hidden Feature Maps', text: 'Middle layers combine edges and motifs into meaning.', color: ELECTRIC, height: 22, face: mkMeshFace('#dbe8ff') },
      { name: 'Weighted Synapses', text: 'Learnable matrix weights tuned during training.', color: SLATE_MID, height: 18, face: mkCircuitFace(CRIMSON) },
      { name: 'Input Tensor Base', text: 'Raw pixels, audio waves, or numbers normalized into vectors.', color: PAPER_LIGHT, height: 26, face: mkGridFace(SLATE_DARK) },
    ],
  },
  {
    id: 'data-pipelines',
    index: '02',
    title: 'Data Pipelines',
    tagline: 'Data particles travelling through processing blocks.',
    domain: 'data',
    domainLabel: 'Data & Cloud',
    accent: 'electric',
    orb: { state: 'working', variant: 'default' },
    orbLabel: 'working',
    howItWorks:
      'Raw events flow through sequential Extract, Transform, and Load stages without blocking downstream apps. Dirty rows are cleaned, enriched with context, and partitioned into analytics-ready storage.',
    realWorld: 'Live stock ticker ingestion, clickstream analytics, and automated ML feature stores.',
    specs: [
      { label: 'Architecture', value: 'ETL / Streaming DAG' },
      { label: 'Guarantee', value: 'Schema Validated' },
    ],
    layers: [
      { name: 'Analytics Warehouse', text: 'Clean, indexed tables ready for BI and ML queries.', color: ELECTRIC, height: 18, face: mkGridFace('#e3eeff') },
      { name: 'Transform Workers', text: 'Stateless stages that deduplicate, normalize, and enrich.', color: CRIMSON, height: 16, face: mkCircuitFace('#ffe2e3') },
      { name: 'Stream Buffer', text: 'Durable event queue absorbing traffic bursts smoothly.', color: SLATE_MID, height: 22, face: mkBarFace(ELECTRIC) },
      { name: 'Source Connectors', text: 'APIs, webhooks, and CDC streams feeding raw records.', color: PAPER_LIGHT, height: 24, face: mkMeshFace(SLATE_DARK) },
    ],
  },
  {
    id: 'distributed-computing',
    index: '03',
    title: 'Distributed Computing',
    tagline: 'Servers communicating across a digital city.',
    domain: 'systems',
    domainLabel: 'Compute & Systems',
    accent: 'crimson',
    orb: { state: 'background', variant: 'spiral' },
    orbLabel: 'background · spiral',
    howItWorks:
      'Workloads split across independent server nodes connected by a high-speed network mesh. Consensus heartbeats detect failed machines instantly and reroute traffic so the system keeps running seamlessly.',
    realWorld: 'Global social networks, multiplayer game backends, and cloud-scale AI training clusters.',
    specs: [
      { label: 'Coordination', value: 'Raft / Gossip Mesh' },
      { label: 'Fault Tolerance', value: 'Zero Single Failure' },
    ],
    layers: [
      { name: 'Edge Load Balancer', text: 'Routes each user request to the healthiest nearby node.', color: CRIMSON, height: 14, face: mkMeshFace('#ffe2e3') },
      { name: 'Service Mesh', text: 'Encrypted east-west RPC traffic with live health checks.', color: ELECTRIC, height: 18, face: mkCircuitFace('#e3eeff') },
      { name: 'Worker Cluster', text: 'Stateless compute pods scaling horizontally on demand.', color: SLATE_MID, height: 24, face: mkGridFace('#9ab6ff') },
      { name: 'Replicated State', text: 'Sharded consensus log surviving single-node outages.', color: PAPER_LIGHT, height: 24, face: mkBarFace(SLATE_DARK) },
    ],
  },
  {
    id: 'transformer',
    index: '04',
    title: 'Transformer Architecture',
    tagline: 'Words transforming into tokens and neural connections.',
    domain: 'ai',
    domainLabel: 'AI & Models',
    accent: 'electric',
    orb: { state: 'reasoning', variant: 'default' },
    orbLabel: 'reasoning',
    howItWorks:
      'Text is sliced into numeric tokens paired with positional coordinates, then fed into Self-Attention heads. Every token looks across the whole sentence at once to weigh which words clarify its meaning.',
    realWorld: 'Large language models, real-time code assistants, and neural machine translation.',
    specs: [
      { label: 'Mechanism', value: 'Q · Kᵀ / √d Attention' },
      { label: 'Execution', value: 'Full Context Parallel' },
    ],
    layers: [
      { name: 'Next-Token Softmax', text: 'Projects hidden states over vocabulary probabilities.', color: ELECTRIC, height: 14, face: mkBarFace('#e3eeff') },
      { name: 'Feed-Forward MLP', text: 'Refines each token representation independently per layer.', color: SLATE_MID, height: 20, face: mkGridFace(ELECTRIC) },
      { name: 'Multi-Head Attention', text: 'Cross-links every word pair to capture long context.', color: CRIMSON, height: 22, face: mkMeshFace('#ffe2e3') },
      { name: 'Token + Pos Embeddings', text: 'Maps subwords and word order into dense vectors.', color: PAPER_LIGHT, height: 22, face: mkCircuitFace(SLATE_DARK) },
    ],
  },
  {
    id: 'blockchain',
    index: '05',
    title: 'Blockchain',
    tagline: 'Glowing blocks connecting into a secure chain.',
    domain: 'data',
    domainLabel: 'Data & Cloud',
    accent: 'crimson',
    orb: { state: 'working', variant: 'gyro' },
    orbLabel: 'working · gyro',
    howItWorks:
      'Transactions bundle into blocks sealed with a cryptographic SHA-256 fingerprint of their contents plus the previous block’s hash. Changing one bit breaks every downstream link, guaranteeing tamper evidence.',
    realWorld: 'Verifiable audit trails, supply-chain provenance, and decentralized settlement ledgers.',
    specs: [
      { label: 'Integrity', value: 'SHA-256 Hash Link' },
      { label: 'State', value: 'Append-Only Ledger' },
    ],
    layers: [
      { name: 'Consensus Seal', text: 'Validators agree on canonical block ordering.', color: CRIMSON, height: 14, face: mkMeshFace('#ffe2e3') },
      { name: 'Merkle Root Header', text: 'Single fingerprint committing all transactions inside.', color: SLATE_MID, height: 18, face: mkCircuitFace(CRIMSON) },
      { name: 'Linked Hash Chain', text: 'Each block locks onto its parent’s exact digest.', color: ELECTRIC, height: 22, face: mkBarFace('#dbe8ff') },
      { name: 'P2P Mempool', text: 'Broadcasted signed transactions waiting for inclusion.', color: PAPER_LIGHT, height: 24, face: mkGridFace(SLATE_DARK) },
    ],
  },
  {
    id: 'cloud-computing',
    index: '06',
    title: 'Cloud Computing',
    tagline: 'Data travelling between global data centres.',
    domain: 'data',
    domainLabel: 'Data & Cloud',
    accent: 'electric',
    orb: { state: 'background', variant: 'default' },
    orbLabel: 'background',
    howItWorks:
      'Anycast routing guides your request to the closest regional point of presence while fibre backbones synchronize replicas worldwide. Compute containers spin up elastically to match sudden traffic spikes.',
    realWorld: 'Global streaming platforms, multi-region SaaS apps, and serverless API hosting.',
    specs: [
      { label: 'Routing', value: 'Anycast Edge DNS' },
      { label: 'Scaling', value: 'Elastic Multi-Region' },
    ],
    layers: [
      { name: 'Global Edge CDN', text: 'Caches static and API assets milliseconds from users.', color: ELECTRIC, height: 14, face: mkMeshFace('#e3eeff') },
      { name: 'Serverless Compute', text: 'Auto-scaling containers activated per request.', color: CRIMSON, height: 20, face: mkGridFace('#ffe2e3') },
      { name: 'Backbone Fabric', text: 'Private subsea optical links syncing regions rapidly.', color: SLATE_MID, height: 18, face: mkCircuitFace(ELECTRIC) },
      { name: 'Multi-Zone Storage', text: 'Redundant disks replicated across availability zones.', color: PAPER_LIGHT, height: 26, face: mkBarFace(SLATE_DARK) },
    ],
  },
  {
    id: 'quantum-computing',
    index: '07',
    title: 'Quantum Computing',
    tagline: 'Visualizing qubits and quantum states.',
    domain: 'systems',
    domainLabel: 'Compute & Systems',
    accent: 'crimson',
    orb: { state: 'waiting', variant: 'default' },
    orbLabel: 'waiting',
    howItWorks:
      'Unlike classical bits locked at 0 or 1, a qubit exists in a superposition of both states simultaneously on the Bloch sphere. Entanglement links qubits so quantum gates interfere wrong paths out and amplify right answers.',
    realWorld: 'Molecular drug discovery, battery chemistry simulation, and combinatorial optimization.',
    specs: [
      { label: 'State Space', value: 'α|0⟩ + β|1⟩' },
      { label: 'Scaling', value: '2ⁿ Amplitudes' },
    ],
    layers: [
      { name: 'Classical Readout', text: 'Measures collapsed 0/1 bitstrings after interference.', color: ELECTRIC, height: 14, face: mkBarFace('#e3eeff') },
      { name: 'Quantum Gate Pulses', text: 'Precision microwave pulses rotating qubit phases.', color: CRIMSON, height: 18, face: mkCircuitFace('#ffe2e3') },
      { name: 'Dilution Cryostat', text: 'Millikelvin shield isolating states from thermal noise.', color: SLATE_MID, height: 22, face: mkGridFace(CRIMSON) },
      { name: 'Superconducting Qubits', text: 'Entangled Josephson junctions holding phase coherence.', color: PAPER_LIGHT, height: 26, face: mkMeshFace(SLATE_DARK) },
    ],
  },
  {
    id: 'computer-vision',
    index: '08',
    title: 'Computer Vision',
    tagline: 'AI identifying objects in images.',
    domain: 'ai',
    domainLabel: 'AI & Models',
    accent: 'electric',
    orb: { state: 'searching', variant: 'default' },
    orbLabel: 'searching',
    howItWorks:
      'Convolutional or patch filters slide across raw pixel grids to detect lines, textures, and parts hierarchically. Detection heads draw tight bounding boxes and output per-object confidence percentages.',
    realWorld: 'Autonomous lane perception, warehouse defect inspection, and instant OCR scanning.',
    specs: [
      { label: 'Output', value: 'BBox + Class Conf' },
      { label: 'Backbone', value: 'CNN / Vision ViT' },
    ],
    layers: [
      { name: 'Detection Overlay', text: 'Draws labeled boxes with non-max suppression.', color: CRIMSON, height: 14, face: mkGridFace('#ffe2e3') },
      { name: 'Feature Pyramid', text: 'Detects small distant details alongside large objects.', color: ELECTRIC, height: 20, face: mkMeshFace('#e3eeff') },
      { name: 'Spatial Convolutions', text: 'Extracts edges, corners, shapes, and semantic regions.', color: SLATE_MID, height: 20, face: mkCircuitFace(ELECTRIC) },
      { name: 'RGB Pixel Matrix', text: 'Normalized red, green, blue sensor channels.', color: PAPER_LIGHT, height: 24, face: mkBarFace(SLATE_DARK) },
    ],
  },
  {
    id: 'gpu-computing',
    index: '09',
    title: 'GPU Computing',
    tagline: 'Thousands of calculations happening simultaneously.',
    domain: 'systems',
    domainLabel: 'Compute & Systems',
    accent: 'crimson',
    orb: { state: 'compacting', variant: 'fuse' },
    orbLabel: 'compacting · fuse',
    howItWorks:
      'Instead of executing one complex thread at a time like a CPU, GPUs schedule thousands of lightweight cores in lockstep warps. Matrix math across millions of weights runs together in a single clock cycle.',
    realWorld: 'Real-time ray tracing, deep learning training, and large-scale physics simulations.',
    specs: [
      { label: 'Parallelism', value: 'SIMD Tensor Warps' },
      { label: 'Throughput', value: 'TFLOPS Matrix Math' },
    ],
    layers: [
      { name: 'Host Scheduler', text: 'Dispatches CUDA / compute kernels from CPU to device.', color: ELECTRIC, height: 14, face: mkBarFace('#e3eeff') },
      { name: 'Tensor Core Array', text: 'Dedicated 4×4 matrix-multiply units executing FP16.', color: CRIMSON, height: 20, face: mkGridFace('#ffe2e3') },
      { name: 'Shared L1 Cache', text: 'Ultra-fast on-chip SRAM feeding thread blocks.', color: SLATE_MID, height: 20, face: mkCircuitFace(CRIMSON) },
      { name: 'High-Bandwidth VRAM', text: 'Wide memory bus streaming gigabytes per millisecond.', color: PAPER_LIGHT, height: 26, face: mkMeshFace(SLATE_DARK) },
    ],
  },
  {
    id: 'cybersecurity',
    index: '10',
    title: 'Cybersecurity',
    tagline: 'Digital networks detecting suspicious activity.',
    domain: 'systems',
    domainLabel: 'Compute & Systems',
    accent: 'electric',
    orb: { state: 'searching', variant: 'lighthouse' },
    orbLabel: 'searching · lighthouse',
    howItWorks:
      'Deep packet inspection and behavioral anomaly models watch network traffic against baseline identity profiles. When an unauthorized scan or credential spike appears, zero-trust rules isolate that path immediately.',
    realWorld: 'Banking fraud shields, DDoS edge mitigation, and enterprise endpoint intrusion defense.',
    specs: [
      { label: 'Model', value: 'Zero-Trust + Anomaly' },
      { label: 'Response', value: 'Auto Quarantine' },
    ],
    layers: [
      { name: 'Active Mitigation', text: 'Drops malicious sockets and rotates keys automatically.', color: CRIMSON, height: 14, face: mkMeshFace('#ffe2e3') },
      { name: 'Behavior Scorer', text: 'Flags abnormal payload timing, geo-hops, and spikes.', color: ELECTRIC, height: 18, face: mkBarFace('#e3eeff') },
      { name: 'TLS Inspection', text: 'Verifies signed identity certificates per hop.', color: SLATE_MID, height: 22, face: mkCircuitFace(ELECTRIC) },
      { name: 'Edge Packet Filter', text: 'Blocks malformed headers before reaching services.', color: PAPER_LIGHT, height: 24, face: mkGridFace(SLATE_DARK) },
    ],
  },
  {
    id: 'robotics',
    index: '11',
    title: 'Robotics',
    tagline: 'Sensors converting real-world information into actions.',
    domain: 'systems',
    domainLabel: 'Compute & Systems',
    accent: 'crimson',
    orb: { state: 'retrying', variant: 'default' },
    orbLabel: 'retrying',
    howItWorks:
      'LiDAR, IMUs, and stereo cameras continuously sample the physical environment in a fast control loop. Motion planners solve inverse kinematics and drive electric actuators cleanly around obstacles.',
    realWorld: 'Surgical precision arms, warehouse fulfillment bots, and autonomous drones.',
    specs: [
      { label: 'Loop Rate', value: '1000 Hz Control' },
      { label: 'Pipeline', value: 'Sense → Plan → Act' },
    ],
    layers: [
      { name: 'Servo Actuators', text: 'Torque-controlled joints moving smoothly to target poses.', color: CRIMSON, height: 16, face: mkCircuitFace('#ffe2e3') },
      { name: 'Trajectory Planner', text: 'Computes collision-free joint paths in real time.', color: ELECTRIC, height: 18, face: mkMeshFace('#e3eeff') },
      { name: 'Sensor Fusion EKF', text: 'Combines LiDAR, camera, and IMU into one world state.', color: SLATE_MID, height: 22, face: mkBarFace(CRIMSON) },
      { name: 'Physical Chassis', text: 'Rigid frame grounded by encoders and contact sensors.', color: PAPER_LIGHT, height: 24, face: mkGridFace(SLATE_DARK) },
    ],
  },
  {
    id: 'rag-architecture',
    index: '12',
    title: 'RAG Architecture',
    tagline: 'Documents connecting to AI-generated answers.',
    domain: 'ai',
    domainLabel: 'AI & Models',
    accent: 'electric',
    orb: { state: 'retrying', variant: 'surge' },
    orbLabel: 'retrying · surge',
    howItWorks:
      'Instead of relying purely on memorized training weights, Retrieval-Augmented Generation converts your question into an embedding vector, retrieves the exact matching document paragraphs, and feeds them to the LLM as verified context.',
    realWorld: 'Enterprise knowledge copilots, legal research assistants, and cited customer support.',
    specs: [
      { label: 'Grounding', value: 'Vector Top-K + LLM' },
      { label: 'Benefit', value: 'Verifiable Citations' },
    ],
    layers: [
      { name: 'Cited Response', text: 'LLM synthesizes a clear answer pointing to exact sources.', color: ELECTRIC, height: 14, face: mkBarFace('#e3eeff') },
      { name: 'Prompt Assembly', text: 'Combines user question with top retrieved chunks.', color: CRIMSON, height: 18, face: mkCircuitFace('#ffe2e3') },
      { name: 'Vector Retrieval', text: 'Cosine similarity matches query meaning against passages.', color: SLATE_MID, height: 22, face: mkMeshFace(ELECTRIC) },
      { name: 'Chunked Knowledge Base', text: 'PDFs, docs, and wikis indexed cleanly in vector store.', color: PAPER_LIGHT, height: 24, face: mkGridFace(SLATE_DARK) },
    ],
  },
  {
    id: 'database-indexing',
    index: '13',
    title: 'Database Indexing',
    tagline: 'Queries finding information through database structures.',
    domain: 'data',
    domainLabel: 'Data & Cloud',
    accent: 'crimson',
    orb: { state: 'compacting', variant: 'squeeze' },
    orbLabel: 'compacting · squeeze',
    howItWorks:
      'Rather than scanning millions of rows top-to-bottom, databases maintain balanced B-Trees or HNSW graphs sorted by key. A lookup hops down just 3–4 branch levels to land directly on the target record.',
    realWorld: 'Millisecond airline seat lookups, fintech ledger queries, and instant user search.',
    specs: [
      { label: 'Complexity', value: 'O(log N) Lookup' },
      { label: 'Structure', value: 'B+ Tree / HNSW' },
    ],
    layers: [
      { name: 'Query Planner', text: 'Selects the fastest index path using table statistics.', color: CRIMSON, height: 14, face: mkCircuitFace('#ffe2e3') },
      { name: 'B-Tree Internal Nodes', text: 'Sorted key pivots pruning 99% of irrelevant branches.', color: ELECTRIC, height: 20, face: mkMeshFace('#e3eeff') },
      { name: 'Leaf Page Pointers', text: 'Linked sorted leaves pointing straight to row offsets.', color: SLATE_MID, height: 20, face: mkBarFace(CRIMSON) },
      { name: 'Heap Disk Pages', text: 'Persistent 8 KB blocks holding full table tuples.', color: PAPER_LIGHT, height: 24, face: mkGridFace(SLATE_DARK) },
    ],
  },
  {
    id: 'reinforcement-learning',
    index: '14',
    title: 'Reinforcement Learning',
    tagline: 'An AI agent learning through feedback.',
    domain: 'ai',
    domainLabel: 'AI & Models',
    accent: 'electric',
    orb: { state: 'base', variant: 'default' },
    orbLabel: 'base',
    howItWorks:
      'An autonomous agent observes its current state, picks an action, and receives a scalar reward or penalty from the environment. Over thousands of trial episodes it discovers optimal long-term strategies without human labels.',
    realWorld: 'Game-playing superhuman agents, data-center cooling optimization, and LLM alignment (RLHF).',
    specs: [
      { label: 'Objective', value: 'Maximize Σ γᵗ Rₜ' },
      { label: 'Loop', value: 'State → Action → Reward' },
    ],
    layers: [
      { name: 'Policy π(a|s)', text: 'Chooses the best action probability from learned experience.', color: ELECTRIC, height: 14, face: mkMeshFace('#e3eeff') },
      { name: 'Value Critic V(s)', text: 'Predicts expected future reward of landing in any state.', color: CRIMSON, height: 18, face: mkBarFace('#ffe2e3') },
      { name: 'Replay Buffer', text: 'Stores past state-action-reward transitions for training.', color: SLATE_MID, height: 22, face: mkGridFace(ELECTRIC) },
      { name: 'Environment Physics', text: 'Simulates world rules, obstacles, and goal rewards.', color: PAPER_LIGHT, height: 24, face: mkCircuitFace(SLATE_DARK) },
    ],
  },
  {
    id: 'generative-ai',
    index: '15',
    title: 'Generative AI',
    tagline: 'Random noise transforming into generated content.',
    domain: 'ai',
    domainLabel: 'AI & Models',
    accent: 'crimson',
    orb: { state: 'compacting', variant: 'default' },
    orbLabel: 'compacting',
    howItWorks:
      'Diffusion models start from pure static snow and predict what noise to subtract step by step under text-prompt guidance. Each denoising pass carves sharper structure out of randomness until crisp media emerges.',
    realWorld: 'Concept art synthesis, photorealistic product renders, and audio/video generation.',
    specs: [
      { label: 'Process', value: 'Iterative Denoising' },
      { label: 'Latent Guide', value: 'Cross-Attention Text' },
    ],
    layers: [
      { name: 'VAE Pixel Decoder', text: 'Expands compact latent features into high-res pixels.', color: CRIMSON, height: 14, face: mkGridFace('#ffe2e3') },
      { name: 'Text Conditioning', text: 'Cross-attention steers structure toward prompt words.', color: ELECTRIC, height: 18, face: mkBarFace('#e3eeff') },
      { name: 'U-Net / DiT Denoiser', text: 'Predicts and subtracts Gaussian noise at each step.', color: SLATE_MID, height: 22, face: mkCircuitFace(CRIMSON) },
      { name: 'Latent Gaussian Seed', text: 'Pure random noise field anchoring creative diversity.', color: PAPER_LIGHT, height: 24, face: mkMeshFace(SLATE_DARK) },
    ],
  },
];
