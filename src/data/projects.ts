export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle?: string;
  category: string;
  featured?: boolean;
  technologies: string[];
  description: string;
  details: string;
  architectureNote: string;
  highlights: string[];
  githubUrl: string;
  accent: 'crimson' | 'blue';
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ai-stock-analyzer',
    index: '01',
    title: 'AI Stock Analyzer',
    subtitle: 'Stock Talks',
    category: 'AI / Machine Learning / Full Stack',
    featured: true,
    technologies: ['Python', 'Machine Learning', 'Financial Data', 'NLP', 'APIs', 'Next.js', 'PostgreSQL'],
    description:
      'An intelligent stock analysis platform combining market data, technical indicators, NLP news sentiment, and machine learning insights.',
    details:
      'Real-time stock analysis and trading intelligence platform (Stock Talks) uniting market data ingestion, technical indicator calculations, NLP-powered financial news sentiment, and predictive modeling backed by PostgreSQL.',
    architectureNote:
      'Ingestion workers fetch live market quotes and news feeds, compute sentiment scores and technical signals in Python, persist structured records in PostgreSQL, and serve updates to a responsive web frontend via APIs and WebSockets.',
    highlights: ['Real-time market data', 'NLP news sentiment', 'Predictive ML modeling'],
    githubUrl: 'https://github.com/Rajputakash10-ux',
    accent: 'crimson',
  },
  {
    id: 'nlp-intent-classification',
    index: '02',
    title: 'NLP Intent Classification',
    category: 'Natural Language Processing',
    featured: true,
    technologies: ['Python', 'TensorFlow', 'HuggingFace', 'BERT', 'NLP', 'FastAPI'],
    description:
      'An NLP-based classification system designed to identify user intent, extract entities, and generate context-aware responses from natural language inputs.',
    details:
      'Conversational AI backend built with transformer models for real-time multi-intent classification and named entity extraction, deployed behind a clean FastAPI inference service.',
    architectureNote:
      'Incoming user queries are tokenized and scored through a fine-tuned transformer intent classifier, paired with entity extraction and structured JSON responses served over FastAPI.',
    highlights: ['Transformer intent detection', 'Entity extraction', 'FastAPI inference service'],
    githubUrl: 'https://github.com/Rajputakash10-ux',
    accent: 'blue',
  },
  {
    id: 'data-engineering-pipeline',
    index: '03',
    title: 'Data Engineering Pipeline',
    subtitle: 'Automated ML & ETL Engine',
    category: 'Data Engineering',
    technologies: ['Python', 'MySQL', 'SQL', 'ETL', 'Docker', 'scikit-learn', 'XGBoost'],
    description:
      'A structured data processing and automated ML pipeline covering ingestion, cleaning, transformation, feature engineering, versioning, and reporting.',
    details:
      'End-to-end automated data and machine learning pipeline designed to ingest raw records, enforce schema validation, execute SQL/ETL transformations, train tuned models, and package workflows inside Docker.',
    architectureNote:
      'Modular Python stages clean and transform raw sources into relational storage, automate feature pipelines and hyperparameter tuning, track model versions, and run reproducibly in containerized environments.',
    highlights: ['Ingestion & ETL automation', 'Containerized with Docker', 'Feature & model versioning'],
    githubUrl: 'https://github.com/Rajputakash10-ux',
    accent: 'crimson',
  },
  {
    id: 'sentiment-analytics',
    index: '04',
    title: 'Sentiment Analytics',
    category: 'Data Science',
    technologies: ['Python', 'NLTK', 'spaCy', 'Pandas', 'Matplotlib'],
    description:
      'Multi-class sentiment analysis on financial news and social media data to surface interpretable market signals and trend visualizations.',
    details:
      'Applied NLP and exploratory data science project transforming raw financial headlines and social commentary into multi-class polarity distributions and clear time-series charts.',
    architectureNote:
      'Text preprocessing and lemmatization via NLTK and spaCy feed sentiment scoring routines aggregated in Pandas DataFrames and visualized with Matplotlib.',
    highlights: ['Multi-class polarity scoring', 'Financial NLP processing', 'Visual trend reporting'],
    githubUrl: 'https://github.com/Rajputakash10-ux',
    accent: 'blue',
  },
];
