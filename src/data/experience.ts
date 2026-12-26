export interface TimelineEntry {
  id: string;
  date: string;
  organization: string;
  role: string;
  location: string;
  description: string;
  highlights: string[];
  accent: 'crimson' | 'blue';
}

export const PROFILE = {
  brand: 'AQVERION',
  company: 'Aqverion',
  fullName: 'Akash Singh',
  eyebrow: 'DATA SCIENTIST / AI & DATA ENGINEER',
  email: 'rajputakash1656@gmail.com',
  location: 'Mumbai, India',
  githubHandle: 'Rajputakash10-ux',
  githubUrl: 'https://github.com/Rajputakash10-ux',
  linkedinHandle: 'akash-rajput-9433aa368',
  linkedinUrl: 'https://www.linkedin.com/in/akash-rajput-9433aa368',
};

export const TIMELINE: TimelineEntry[] = [
  {
    id: 'freelance',
    date: '2023 – Present',
    organization: 'Aqverion',
    role: 'Founder · Data Science & ML Engineer',
    location: 'Mumbai, India',
    description:
      'Designing and shipping applied AI, NLP, and data engineering systems with production-minded architecture.',
    highlights: [
      'Built and deployed NLP chatbot with real-time intent classification',
      'Developed end-to-end ML pipeline for predictive analytics',
      'Created Stock Talks — live stock analysis & trading platform',
    ],
    accent: 'crimson',
  },
  {
    id: 'education',
    date: 'Jul 2023 – May 2026',
    organization: 'JVM Mehta Degree College',
    role: 'B.Sc. Computer Science',
    location: 'Airoli, Mumbai',
    description:
      'Focused academic foundation in computer science, algorithms, databases, and applied machine learning.',
    highlights: [
      'Grade A · CGPA: 8.50',
      'Coding Club member · Placement Cell volunteer · Tech Fest organizer',
      'Built 3 production-grade ML projects during coursework',
    ],
    accent: 'blue',
  },
];

export function buildResumeText(): string {
  return [
    'AKASH SINGH',
    'Data Scientist / AI & Data Engineer',
    `Mumbai, India | ${PROFILE.email}`,
    `GitHub: ${PROFILE.githubUrl}`,
    `LinkedIn: ${PROFILE.linkedinUrl}`,
    '',
    'PROFILE',
    'Computer Science graduate passionate about Artificial Intelligence, Machine Learning,',
    'Data Engineering, and building intelligent software systems.',
    '',
    'EDUCATION',
    'B.Sc. Computer Science — JVM Mehta Degree College (Jul 2023 – May 2026 | Airoli, Mumbai)',
    'CGPA: 8.50 · Grade A',
    '',
    'EXPERIENCE',
    'Aqverion — Founder · Data Science & ML Engineer (2023 – Present | Mumbai, India)',
    '- Built and deployed NLP chatbot with real-time intent classification',
    '- Developed end-to-end ML pipeline for predictive analytics',
    '- Created Stock Talks — live stock analysis & trading platform',
    '',
    'PROJECTS',
    '- AI Stock Analyzer (Python, Machine Learning, Financial Data, NLP, APIs, Next.js, PostgreSQL)',
    '- NLP Intent Classification (Python, TensorFlow, HuggingFace, BERT, NLP, FastAPI)',
    '- Data Engineering Pipeline (Python, MySQL, SQL, ETL, Docker, scikit-learn, XGBoost)',
    '- Sentiment Analytics (Python, NLTK, spaCy, Pandas, Matplotlib)',
    '',
    'TECHNOLOGY STACK',
    'AI & ML: Python, TensorFlow, PyTorch, Scikit-learn, Hugging Face',
    'Data Engineering: MySQL, PostgreSQL, SQL, Pandas, NumPy, ETL / ELT',
    'Development & Infrastructure: React, Next.js, Node.js, FastAPI, Docker, Git, AWS',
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
