export type ThemeMode = 'dark' | 'light' | 'bw';

export type ProjectCategory =
  | 'All'
  | 'Featured'
  | 'NLP / AI'
  | 'MLOps'
  | 'Data Science'
  | 'Full-Stack + ML';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All' | 'Featured'>;
  featured: boolean;
  isLive?: boolean;
  summary: string;
  description: string;
  highlights: string[];
  stack: string[];
  codeUrl: string;
  demoUrl?: string;
  architectureNote: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  type: 'experience' | 'education';
  points: string[];
  stack: string[];
}

export interface SkillGroup {
  id: string;
  name: string;
  shortLabel: string;
  percentage: number;
  tools: string[];
}

export const PROFILE = {
  brand: 'AS/',
  firstName: 'Akash',
  lastName: 'Singh',
  fullName: 'Akash Singh',
  role: 'Data Scientist & AI/ML Engineer',
  headline: "Hi, I'm Akash",
  subheadline:
    'B.Sc. CS graduate building intelligent systems with Python, ML & full-stack web tech. I ship real projects — not just tutorials.',
  location: 'Mumbai, India',
  email: 'rajputakash1656@gmail.com',
  githubHandle: 'Rajputakash10-ux',
  githubUrl: 'https://github.com/Rajputakash10-ux',
  linkedinHandle: 'akash-rajput-9433aa368',
  linkedinUrl: 'https://www.linkedin.com/in/akash-rajput-9433aa368',
  linkedinShortUrl: 'linkedin.com/in/akash-rajput',
  availability: 'Available for opportunities · Open to full-time Data Science / ML roles',
};

export const HERO_STATS = [
  { value: '3+', label: 'ML Projects Deployed' },
  { value: '2+', label: 'Years Experience' },
  { value: '8.5', label: 'CGPA' },
  { value: '∞', label: 'Curiosity' },
];

export const ABOUT_PARAGRAPHS = [
  "I'm a B.Sc. Computer Science graduate (2026) passionate about building intelligent systems that solve real-world problems. My core focus is Python, Machine Learning, NLP, and full-stack web development.",
  "From deploying ML pipelines to building NLP chatbots and a live stock analysis platform, I combine technical depth with a ship-fast mindset. I'm currently seeking a full-time Data Science role where I can go deeper into MLOps, model deployment, and real-time data systems.",
];

export const ABOUT_PRINCIPLES = [
  'Daily ML practice — consistent, disciplined self-learner',
  'Ships fast with a code-first, production-minded mentality',
  'Technical depth with strong client communication skills',
  'Every GitHub project is real-world grade, not tutorial clones',
];

export const CORE_STACK = [
  'Python',
  'TensorFlow',
  'PyTorch',
  'scikit-learn',
  'HuggingFace',
  'FastAPI',
  'Next.js',
  'PostgreSQL',
  'Docker',
  'React',
  'SQL',
  'NLTK',
];

export const PROJECT_FILTERS: ProjectCategory[] = [
  'All',
  'Featured',
  'NLP / AI',
  'MLOps',
  'Data Science',
  'Full-Stack + ML',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'stock-talks',
    title: 'Stock Talks',
    category: 'Full-Stack + ML',
    featured: true,
    summary:
      'Live stock analysis & trading intelligence platform. Real-time data ingestion, NLP-powered news sentiment, and predictive price modeling.',
    description:
      'A full-stack financial intelligence platform designed for live market monitoring. Combines real-time WebSocket data ingestion with transformer-backed news sentiment scoring and predictive price modeling backed by PostgreSQL.',
    highlights: ['Real-time data', 'NLP sentiment', 'Predictive ML'],
    stack: ['Python', 'NLP', 'Next.js', 'PostgreSQL', 'WebSocket'],
    codeUrl: 'https://github.com/Rajputakash10-ux',
    architectureNote:
      'Streaming ingestion workers feed normalized market ticks and news items into an asynchronous sentiment service, persisting scored signals in PostgreSQL and broadcasting updates to the React client via WebSockets.',
  },
  {
    id: 'nlp-intent-classifier',
    title: 'NLP Intent Classifier',
    category: 'NLP / AI',
    featured: true,
    isLive: true,
    summary:
      'Real-time conversational AI with intent classification, entity extraction, and context-aware response generation using transformer models.',
    description:
      'Transformer-based conversational backend fine-tuned for fast multi-intent classification and named entity extraction. Exposed over a clean FastAPI inference service for real-time integration into web and chat interfaces.',
    highlights: ['BERT-based', 'Intent detection', 'FastAPI served'],
    stack: ['HuggingFace', 'BERT', 'FastAPI', 'Python'],
    codeUrl: 'https://github.com/Rajputakash10-ux',
    demoUrl: 'https://github.com/Rajputakash10-ux',
    architectureNote:
      'Tokenized queries pass through a fine-tuned BERT classification head alongside an entity extraction layer, returning structured intent probabilities and context-aware response payloads under low latency.',
  },
  {
    id: 'ml-pipeline-engine',
    title: 'ML Pipeline Engine',
    category: 'MLOps',
    featured: false,
    summary:
      'End-to-end automated ML pipeline from raw data ingestion to model deployment. Feature engineering, hyperparameter tuning, and model versioning.',
    description:
      'A reproducible machine learning workflow automating ingestion, preprocessing, feature selection, XGBoost hyperparameter tuning, and experiment tracking with containerized deployment artifacts.',
    highlights: ['Auto feature eng.', 'Model versioning', 'Containerized'],
    stack: ['scikit-learn', 'XGBoost', 'Docker', 'MLflow'],
    codeUrl: 'https://github.com/Rajputakash10-ux',
    architectureNote:
      'Modular stages validate incoming tabular schemas, execute versioned feature pipelines, log metrics and artifacts to MLflow, and package winning estimators inside Docker containers.',
  },
  {
    id: 'sentiment-analytics',
    title: 'Sentiment Analytics',
    category: 'Data Science',
    featured: false,
    summary:
      'Multi-class sentiment analysis on financial news and social media data, providing actionable market signals.',
    description:
      'Applied NLP analysis workflow processing financial news headlines and social sentiment streams into multi-class polarity breakdowns and clear visual reports for market trend exploration.',
    highlights: ['Multi-class', 'Financial NLP', 'Visualization'],
    stack: ['NLTK', 'spaCy', 'Pandas', 'Matplotlib'],
    codeUrl: 'https://github.com/Rajputakash10-ux',
    architectureNote:
      'Text normalization and lemmatization with spaCy and NLTK feed a multi-class sentiment scoring pipeline aggregated over time in Pandas and rendered as interpretable time-series visualizations.',
  },
];

export const EXPERIENCE_AND_EDUCATION: ExperienceItem[] = [
  {
    id: 'freelance-ml',
    organization: 'Freelance',
    role: 'Data Science & ML Developer',
    period: '2023 – Present',
    location: 'Mumbai, India',
    type: 'experience',
    points: [
      'Built and deployed NLP chatbot with real-time intent classification',
      'Developed end-to-end ML pipeline for predictive analytics',
      'Created Stock Talks — live stock analysis & trading platform',
    ],
    stack: ['Python', 'TensorFlow', 'FastAPI', 'Next.js', 'PostgreSQL'],
  },
  {
    id: 'jvm-mehta',
    organization: 'JVM Mehta Degree College',
    role: 'B.Sc. Computer Science',
    period: 'Jul 2023 – May 2026',
    location: 'Airoli, Mumbai',
    type: 'education',
    points: [
      'Grade A · 8.50 CGPA — consistently top performer',
      'Coding Club member · Placement Cell volunteer · Tech Fest organizer',
      '3 production-grade ML projects during coursework',
    ],
    stack: ['Python', 'Machine Learning', 'NLP', 'React', 'SQL'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'ml',
    name: 'Machine Learning',
    shortLabel: 'ML / DL',
    percentage: 85,
    tools: ['scikit-learn', 'TensorFlow', 'Keras', 'XGBoost'],
  },
  {
    id: 'nlp',
    name: 'Natural Language Processing',
    shortLabel: 'NLP',
    percentage: 80,
    tools: ['NLTK', 'spaCy', 'HuggingFace', 'BERT'],
  },
  {
    id: 'ds',
    name: 'Data Science & Analysis',
    shortLabel: 'Data Science',
    percentage: 90,
    tools: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
  },
  {
    id: 'fullstack',
    name: 'Full-Stack Development',
    shortLabel: 'Web Dev',
    percentage: 75,
    tools: ['Next.js', 'React', 'FastAPI', 'PostgreSQL'],
  },
  {
    id: 'de',
    name: 'Data Engineering',
    shortLabel: 'Data Eng',
    percentage: 70,
    tools: ['SQL', 'PostgreSQL', 'MongoDB', 'Pandas'],
  },
  {
    id: 'mlops',
    name: 'MLOps & Deployment',
    shortLabel: 'MLOps',
    percentage: 65,
    tools: ['Docker', 'FastAPI', 'GitHub Actions', 'Vercel'],
  },
];

export function buildResumeText(): string {
  return [
    'AKASH SINGH',
    'Data Scientist & AI/ML Engineer',
    `Mumbai, India | ${PROFILE.email}`,
    `GitHub: ${PROFILE.githubUrl}`,
    `LinkedIn: ${PROFILE.linkedinUrl}`,
    '',
    'SUMMARY',
    'B.Sc. Computer Science graduate (2026, 8.50 CGPA) building intelligent systems with Python,',
    'Machine Learning, NLP, and full-stack web technology. Focused on deploying real-world ML',
    'pipelines, transformer-based NLP services, and real-time data systems.',
    '',
    'EXPERIENCE',
    'Freelance — Data Science & ML Developer (2023 – Present | Mumbai, India)',
    '- Built and deployed NLP chatbot with real-time intent classification',
    '- Developed end-to-end ML pipeline for predictive analytics',
    '- Created Stock Talks — live stock analysis & trading platform',
    'Stack: Python, TensorFlow, FastAPI, Next.js, PostgreSQL',
    '',
    'EDUCATION',
    'JVM Mehta Degree College — B.Sc. Computer Science (Jul 2023 – May 2026 | Airoli, Mumbai)',
    '- Grade A · 8.50 CGPA — consistently top performer',
    '- Coding Club member · Placement Cell volunteer · Tech Fest organizer',
    '- Completed 3 production-grade ML projects during coursework',
    '',
    'SELECTED PROJECTS',
    ...PROJECTS.flatMap((p) => [
      `${p.title} (${p.category})`,
      `  ${p.summary}`,
      `  Stack: ${p.stack.join(', ')} | ${p.codeUrl}`,
    ]),
    '',
    'SKILLS',
    ...SKILL_GROUPS.map((s) => `- ${s.name} (${s.percentage}%): ${s.tools.join(', ')}`),
  ].join('\n');
}

export function triggerResumeDownload(): void {
  const blob = new Blob([buildResumeText()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Akash_Singh_Resume.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
