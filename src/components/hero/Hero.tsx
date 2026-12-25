import { triggerResumeDownload } from '../../data/experience';
import { BlueprintHero } from '../ui/blueprint-hero';

interface HeroProps {
  onOpenResume: () => void;
}

export function Hero({ onOpenResume: _onOpenResume }: HeroProps) {
  return (
    <BlueprintHero
      word="AKASH"
      eyebrow="Data Scientist · AI & ML Engineer"
      tagline="Building intelligent AI systems."
      description="Python, SQL, automated data pipelines, and agentic AI workflows — engineered to ship beyond the notebook."
      widthLabel="AI · ML · DATA"
      heightLabel="BUILD 2026"
      sheet={{
        project: 'Akash Portfolio',
        sheet: 'AS-101',
        stack: 'AI / ML / Data',
        location: 'Mumbai, IN',
      }}
      ctaLabel="View my work"
      ctaHref="#projects"
      secondaryLabel="Download CV"
      onSecondaryClick={triggerResumeDownload}
      showHeader={false}
    />
  );
}
