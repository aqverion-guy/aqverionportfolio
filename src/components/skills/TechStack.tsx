import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Boxes,
  Cpu,
  Database,
  Eye,
  Filter,
  GitBranch,
  HardDrive,
  KeyRound,
  Layers,
  MemoryStick,
  Network,
  Play,
  RefreshCw,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Table2,
  TestTube2,
  Wrench,
  Zap,
} from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import {
  KeyboardFolderExplorer,
  type TreeNode,
} from '../ui/keyboard-folder-explorer';
import {
  PatchBayIntegrations,
  type PatchApp,
} from '../ui/patch-bay-integrations';
import python3dImg from '../../assets/images/skill_real_python_1798201020278.jpg';
import sql3dImg from '../../assets/images/skill_3d_sql_1798200040021.jpg';
import langchain3dImg from '../../assets/images/skill_real_langchain_1798201020284.jpg';
import pipelines3dImg from '../../assets/images/skill_3d_pipelines_1798200041514.jpg';
import langgraph3dImg from '../../assets/images/skill_real_langgraph_1798201021703.jpg';
import pytorch3dImg from '../../assets/images/skill_3d_pytorch_1798200038861.jpg';
import ollama3dImg from '../../assets/images/skill_real_ollama_1798201022037.jpg';
import xgboost3dImg from '../../assets/images/skill_real_xgboost_1798201022704.jpg';
import mlflow3dImg from '../../assets/images/skill_real_mlflow_1798201021158.jpg';
import docker3dImg from '../../assets/images/skill_3d_docker_1798200040587.jpg';

interface SkillPreview {
  path: string;
  title: string;
  category: string;
  summary: string;
  image: string;
  accent: 'crimson' | 'blue';
  sockets: string[];
  integrations: PatchApp[];
}

const BLUE = '#1e6bff';
const BLUE_SOFT = '#3b82f6';
const CRIMSON = '#e62429';
const CRIMSON_SOFT = '#f43f5e';

const SKILL_PREVIEWS: SkillPreview[] = [
  {
    path: 'ai-ml/python.py',
    title: 'Python',
    category: 'Core AI Language',
    summary:
      'Primary language for machine learning modeling, feature engineering, API backends, and automation workflows.',
    image: python3dImg,
    accent: 'blue',
    sockets: ['pandas', 'fastapi', 'pytest', 'numpy'],
    integrations: [
      { id: 'fastapi', name: 'FastAPI', icon: Rocket, color: BLUE, gives: 'REST inference APIs', on: true },
      { id: 'pandas', name: 'Pandas', icon: Table2, color: CRIMSON, gives: 'Feature pipelines', on: true },
      { id: 'numpy', name: 'NumPy', icon: Cpu, color: BLUE_SOFT, gives: 'Vectorized compute', on: true },
      { id: 'pytest', name: 'Pytest', icon: TestTube2, color: CRIMSON_SOFT, gives: 'Automated checks' },
    ],
  },
  {
    path: 'ai-ml/langchain.py',
    title: 'LangChain',
    category: 'LLM Orchestration',
    summary:
      'Connects language models to retrieval indexes, prompt templates, and external tools for grounded AI responses.',
    image: langchain3dImg,
    accent: 'blue',
    sockets: ['prompts', 'rag', 'memory', 'tools'],
    integrations: [
      { id: 'rag', name: 'Vector DB', icon: Search, color: BLUE, gives: 'Grounded RAG context', on: true },
      { id: 'prompts', name: 'Prompts', icon: Sparkles, color: CRIMSON, gives: 'Reusable templates', on: true },
      { id: 'tools', name: 'Tool Calls', icon: Wrench, color: BLUE_SOFT, gives: 'Live API actions', on: true },
      { id: 'memory', name: 'Memory', icon: MemoryStick, color: CRIMSON_SOFT, gives: 'Session continuity' },
    ],
  },
  {
    path: 'ai-ml/langgraph.py',
    title: 'LangGraph',
    category: 'Agent Workflows',
    summary:
      'Designs stateful multi-step agent graphs with branching logic, retries, and transparent execution paths.',
    image: langgraph3dImg,
    accent: 'crimson',
    sockets: ['retries', 'state', 'gate', 'checks'],
    integrations: [
      { id: 'state', name: 'State Graph', icon: Network, color: CRIMSON, gives: 'Typed node routing', on: true },
      { id: 'retries', name: 'Retry Loop', icon: RefreshCw, color: BLUE, gives: 'Self-healing runs', on: true },
      { id: 'checks', name: 'Checkpoints', icon: HardDrive, color: CRIMSON_SOFT, gives: 'Resume paused state', on: true },
      { id: 'gate', name: 'Human Gate', icon: ShieldCheck, color: BLUE_SOFT, gives: 'Approval steps' },
    ],
  },
  {
    path: 'ai-ml/pytorch.py',
    title: 'PyTorch',
    category: 'Deep Learning',
    summary:
      'Builds and fine-tunes neural network architectures with reproducible training loops and GPU acceleration.',
    image: pytorch3dImg,
    accent: 'crimson',
    sockets: ['autograd', 'cuda', 'onnx', 'loader'],
    integrations: [
      { id: 'cuda', name: 'CUDA GPU', icon: Zap, color: CRIMSON, gives: 'Fast tensor training', on: true },
      { id: 'autograd', name: 'Autograd', icon: Activity, color: BLUE, gives: 'Gradient updates', on: true },
      { id: 'loader', name: 'DataLoader', icon: Layers, color: BLUE_SOFT, gives: 'Batched streaming', on: true },
      { id: 'onnx', name: 'ONNX Export', icon: Boxes, color: CRIMSON_SOFT, gives: 'Portable serving' },
    ],
  },
  {
    path: 'ai-ml/ollama.json',
    title: 'Ollama',
    category: 'Local Models',
    summary:
      'Runs open-weight language models locally for private experimentation, fast iteration, and zero API latency.',
    image: ollama3dImg,
    accent: 'blue',
    sockets: ['quant', 'weights', 'swap', 'stream'],
    integrations: [
      { id: 'weights', name: 'Local LLMs', icon: HardDrive, color: BLUE, gives: 'Private inference', on: true },
      { id: 'quant', name: 'Quantized', icon: Cpu, color: CRIMSON, gives: 'Low-VRAM runtime', on: true },
      { id: 'stream', name: 'REST Stream', icon: Play, color: BLUE_SOFT, gives: 'Token streaming API', on: true },
      { id: 'swap', name: 'Model Swap', icon: RefreshCw, color: CRIMSON_SOFT, gives: 'Instant switching' },
    ],
  },
  {
    path: 'ai-ml/xgboost.py',
    title: 'XGBoost',
    category: 'Gradient Boosting',
    summary:
      'Delivers strong tabular predictions with tuned regularization, feature importance, and fast inference.',
    image: xgboost3dImg,
    accent: 'crimson',
    sockets: ['shap', 'trees', 'dmatrix', 'cv'],
    integrations: [
      { id: 'trees', name: 'Tree Tuning', icon: GitBranch, color: CRIMSON, gives: 'Regularized splits', on: true },
      { id: 'shap', name: 'SHAP Values', icon: Eye, color: BLUE, gives: 'Feature attribution', on: true },
      { id: 'cv', name: 'Cross-Val', icon: BarChart3, color: CRIMSON_SOFT, gives: 'Stable evaluation', on: true },
      { id: 'dmatrix', name: 'DMatrix', icon: Database, color: BLUE_SOFT, gives: 'Fast tabular memory' },
    ],
  },
  {
    path: 'data-engineering/sql.sql',
    title: 'SQL',
    category: 'Relational Engines',
    summary:
      'Writes analytical queries, joins, CTEs, and clean schema designs across PostgreSQL and MySQL databases.',
    image: sql3dImg,
    accent: 'blue',
    sockets: ['index', 'cte', 'integrity', 'joins'],
    integrations: [
      { id: 'cte', name: 'CTEs & Views', icon: Layers, color: BLUE, gives: 'Readable transforms', on: true },
      { id: 'index', name: 'Indexing', icon: Zap, color: CRIMSON, gives: 'Sub-second reads', on: true },
      { id: 'joins', name: 'Analytics', icon: Table2, color: BLUE_SOFT, gives: 'Multi-table metrics', on: true },
      { id: 'integrity', name: 'Constraints', icon: ShieldCheck, color: CRIMSON_SOFT, gives: 'Clean schemas' },
    ],
  },
  {
    path: 'data-engineering/pipelines.py',
    title: 'Data Pipelines',
    category: 'Automated ETL',
    summary:
      'Extracts, validates, transforms, and loads structured datasets cleanly so downstream models stay reliable.',
    image: pipelines3dImg,
    accent: 'crimson',
    sockets: ['validate', 'extract', 'sync', 'transform'],
    integrations: [
      { id: 'extract', name: 'Extractors', icon: Database, color: CRIMSON, gives: 'Scheduled ingestion', on: true },
      { id: 'validate', name: 'Validation', icon: ShieldCheck, color: BLUE, gives: 'Schema checks', on: true },
      { id: 'transform', name: 'Transforms', icon: Filter, color: BLUE_SOFT, gives: 'Clean features', on: true },
      { id: 'sync', name: 'Loaders', icon: Server, color: CRIMSON_SOFT, gives: 'Warehouse sync' },
    ],
  },
  {
    path: 'infrastructure/mlflow.yml',
    title: 'MLflow',
    category: 'Model Lifecycle',
    summary:
      'Logs experiment metrics, parameters, and versioned model artifacts for reproducible evaluation and rollout.',
    image: mlflow3dImg,
    accent: 'blue',
    sockets: ['registry', 'tracking', 'gates', 'artifacts'],
    integrations: [
      { id: 'tracking', name: 'Tracking', icon: BarChart3, color: BLUE, gives: 'Params & metrics', on: true },
      { id: 'registry', name: 'Registry', icon: GitBranch, color: CRIMSON, gives: 'Versioned models', on: true },
      { id: 'artifacts', name: 'Artifacts', icon: HardDrive, color: BLUE_SOFT, gives: 'Saved model weights', on: true },
      { id: 'gates', name: 'Stage Gates', icon: Rocket, color: CRIMSON_SOFT, gives: 'Prod promotion' },
    ],
  },
  {
    path: 'infrastructure/docker.yml',
    title: 'Docker & Cloud',
    category: 'Deployment Infra',
    summary:
      'Packages Python services, databases, and ML runtimes into portable containers ready for cloud deployment.',
    image: docker3dImg,
    accent: 'blue',
    sockets: ['compose', 'containers', 'health', 'secrets'],
    integrations: [
      { id: 'containers', name: 'Containers', icon: Boxes, color: BLUE, gives: 'Portable builds', on: true },
      { id: 'compose', name: 'Compose', icon: Network, color: CRIMSON, gives: 'Multi-service stack', on: true },
      { id: 'secrets', name: 'Env Config', icon: KeyRound, color: BLUE_SOFT, gives: 'Safe secret injection', on: true },
      { id: 'health', name: 'Healthcheck', icon: Activity, color: CRIMSON_SOFT, gives: 'Auto-restart probes' },
    ],
  },
];

const PREVIEW_BY_PATH = Object.fromEntries(
  SKILL_PREVIEWS.map((item) => [item.path, item]),
);

const SKILL_TREE_NODES: TreeNode[] = [
  {
    name: 'ai-ml',
    children: [
      { name: 'python.py', meta: 'Core' },
      { name: 'langchain.py', meta: 'LLM' },
      { name: 'langgraph.py', meta: 'Agents' },
      { name: 'pytorch.py', meta: 'DL' },
      { name: 'ollama.json', meta: 'Local' },
      { name: 'xgboost.py', meta: 'ML' },
    ],
  },
  {
    name: 'data-engineering',
    children: [
      { name: 'sql.sql', meta: 'DB' },
      { name: 'pipelines.py', meta: 'ETL' },
    ],
  },
  {
    name: 'infrastructure',
    children: [
      { name: 'mlflow.yml', meta: 'Ops' },
      { name: 'docker.yml', meta: 'Cloud' },
    ],
  },
];

export function TechStack() {
  const reduced = useReducedMotion();
  const [activePath, setActivePath] = useState<string>('ai-ml/python.py');
  const [connectedCount, setConnectedCount] = useState<number>(3);
  const active = PREVIEW_BY_PATH[activePath] ?? SKILL_PREVIEWS[0];
  const isCrimson = active.accent === 'crimson';

  const handleSelect = (path: string, node: TreeNode) => {
    if (Array.isArray(node.children)) return;
    const match = PREVIEW_BY_PATH[path];
    if (match) {
      setActivePath(path);
      setConnectedCount(match.integrations.filter((i) => i.on).length);
    }
  };

  return (
    <section
      id="stack"
      className="relative py-20 sm:py-24 border-b border-black/[0.08] bg-[#f4f6fb] dark:border-white/[0.08] dark:bg-[#07090f] bg-halftone overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch"
        >
          {/* Left: Interactive Keyboard Folder Explorer */}
          <div className="lg:col-span-4 flex">
            <KeyboardFolderExplorer
              rootLabel="aqverion-ai-stack"
              nodes={SKILL_TREE_NODES}
              defaultExpanded={['ai-ml', 'data-engineering', 'infrastructure']}
              defaultSelected="ai-ml/python.py"
              onSelect={handleSelect}
              className="h-full border-black/[0.08] dark:border-white/[0.08]"
            />
          </div>

          {/* Right: Compact-bordered 3D skill visual + interactive Patch Bay integrations */}
          <div className="lg:col-span-8 flex">
            <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-xs dark:border-white/[0.08] dark:bg-[#10131d] dark:shadow-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: isCrimson
                    ? 'radial-gradient(50% 60% at 18% 22%, rgba(230, 36, 41, 0.1) 0%, transparent 72%)'
                    : 'radial-gradient(50% 60% at 18% 22%, rgba(30, 107, 255, 0.1) 0%, transparent 72%)',
                }}
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={active.path}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 flex h-full flex-col"
                >
                  {/* Top: 3D studio image paired with skill info */}
                  <div className="flex flex-col sm:flex-row gap-5 p-5 sm:p-6 items-start sm:items-center">
                    <div className="relative w-full sm:w-40 aspect-[4/3] sm:aspect-[3/4] shrink-0 overflow-hidden rounded-xl border border-black/[0.08] bg-[#edf1f8] dark:border-white/[0.08] dark:bg-[#07090f]">
                      <img
                        src={active.image}
                        alt={`3D ${active.title} visual`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-1 min-w-0 flex-col">
                      <p
                        className="font-mono-tech text-[11px] tracking-[0.16em] uppercase mb-1.5"
                        style={{ color: isCrimson ? '#e62429' : '#1e6bff' }}
                      >
                        {active.category}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0c1220] dark:text-[#f5f7ff] mb-2">
                        {active.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#334155] dark:text-[#c5cbe0] mb-3 max-w-xl">
                        {active.summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11px] text-[#58657a] dark:text-[#9299aa]">
                        <span>{active.path}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums text-[#334155] dark:text-[#c5cbe0]">
                          {connectedCount} of {active.integrations.length} linked
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Interactive Patch Bay Integrations wired to the active skill */}
                  <div className="mt-auto border-t border-black/[0.08] bg-[#f4f6fb]/75 px-4 pt-9 pb-5 dark:border-white/[0.08] dark:bg-[#0c101b]/55 sm:px-6">
                    <PatchBayIntegrations
                      key={active.path}
                      panel={active.title}
                      apps={active.integrations}
                      sockets={active.sockets}
                      onChange={(c) => setConnectedCount(c.length)}
                    />
                    <p className="mt-3 text-[11px] text-[#58657a] dark:text-[#69738c]">
                      Drag a cable plug into its socket or click any switch to toggle integration links.
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
