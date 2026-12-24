export interface TechItem {
  name: string;
  monogram: string;
  brandColor: string;
  shadowTint: 'crimson' | 'blue';
}

export interface TechGroup {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  items: TechItem[];
}

export const TECH_GROUPS: TechGroup[] = [
  {
    id: 'ai-ml',
    index: '01',
    title: 'AI & Machine Learning',
    subtitle: 'Models, training pipelines, and natural language systems',
    items: [
      { name: 'Python', monogram: 'Py', brandColor: '#3776AB', shadowTint: 'blue' },
      { name: 'TensorFlow', monogram: 'TF', brandColor: '#FF6F00', shadowTint: 'crimson' },
      { name: 'PyTorch', monogram: 'PT', brandColor: '#EE4C2C', shadowTint: 'crimson' },
      { name: 'Scikit-learn', monogram: 'SK', brandColor: '#F7931E', shadowTint: 'crimson' },
      { name: 'Hugging Face', monogram: 'HF', brandColor: '#FFD21E', shadowTint: 'blue' },
    ],
  },
  {
    id: 'data-eng',
    index: '02',
    title: 'Data Engineering',
    subtitle: 'Relational architecture, transformation workflows, and analytics',
    items: [
      { name: 'MySQL', monogram: 'My', brandColor: '#4479A1', shadowTint: 'blue' },
      { name: 'PostgreSQL', monogram: 'PG', brandColor: '#336791', shadowTint: 'blue' },
      { name: 'SQL', monogram: 'SQ', brandColor: '#38BDF8', shadowTint: 'blue' },
      { name: 'Pandas', monogram: 'Pd', brandColor: '#8B5CF6', shadowTint: 'blue' },
      { name: 'NumPy', monogram: 'Np', brandColor: '#4DABCF', shadowTint: 'blue' },
      { name: 'ETL / ELT', monogram: 'ET', brandColor: '#E62429', shadowTint: 'crimson' },
    ],
  },
  {
    id: 'dev-infra',
    index: '03',
    title: 'Development & Infrastructure',
    subtitle: 'Full-stack delivery, APIs, containerization, and cloud foundations',
    items: [
      { name: 'React', monogram: 'Re', brandColor: '#61DAFB', shadowTint: 'blue' },
      { name: 'Next.js', monogram: 'Nx', brandColor: '#F5F7FF', shadowTint: 'blue' },
      { name: 'Node.js', monogram: 'Nd', brandColor: '#5FA04E', shadowTint: 'blue' },
      { name: 'FastAPI', monogram: 'FA', brandColor: '#009688', shadowTint: 'blue' },
      { name: 'Docker', monogram: 'Dk', brandColor: '#2496ED', shadowTint: 'blue' },
      { name: 'Git', monogram: 'Gt', brandColor: '#F05032', shadowTint: 'crimson' },
      { name: 'AWS', monogram: 'AW', brandColor: '#FF9900', shadowTint: 'crimson' },
    ],
  },
];

export const INTERESTS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Natural Language Processing',
  'Data Engineering',
  'SQL & Database Architecture',
  'Backend Development',
  'Cloud Technologies',
];
