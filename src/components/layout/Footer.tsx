import { useSyncExternalStore } from 'react';
import { PROFILE, triggerResumeDownload } from '../../data/experience';
import { playDownload, playModal } from '../../lib/sfx';
import { SpiderWebTearFooter } from '../ui/spider-web-tear-footer';

interface FooterProps {
  onOpenResume?: () => void;
}

const subscribeTheme = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  return () => mo.disconnect();
};

const getIsDark = () => document.documentElement.classList.contains('dark');

export function Footer({ onOpenResume }: FooterProps) {
  const isDark = useSyncExternalStore(subscribeTheme, getIsDark, () => true);

  const handleResumeAction = () => {
    if (onOpenResume) {
      playModal(true);
      onOpenResume();
    } else {
      playDownload();
      triggerResumeDownload();
    }
  };

  return (
    <SpiderWebTearFooter
      id="contact"
      brand="AQVERION."
      name={PROFILE.company}
      logoHref="#top"
      email={PROFILE.email}
      sheet={isDark ? '#11182c' : '#1e6bff'}
      sheetInk="#f5f7ff"
      paper={isDark ? '#07090f' : '#f4f6fb'}
      paperInk={isDark ? '#f5f7ff' : '#0c1220'}
      flapColor={isDark ? '#dce4f5' : '#ffffff'}
      accent="#e62429"
      newsletter={{
        label: 'drop your email for AI & ML builds',
        placeholder: 'your@email',
      }}
      status={{ label: 'open for AI & ML roles', href: '#contact' }}
      mark="AQ / 2026"
      timeZone="Asia/Kolkata"
      timeLabel="MUM"
      socials={[
        { icon: 'github', label: 'GitHub', href: PROFILE.githubUrl },
        { icon: 'linkedin', label: 'LinkedIn', href: PROFILE.linkedinUrl },
        { icon: 'mail', label: 'Email', href: `mailto:${PROFILE.email}` },
      ]}
      columns={[
        {
          title: 'index',
          links: [
            { label: 'Projects', href: '#projects' },
            { label: 'Math → Code', href: '#theory' },
            { label: 'Tech Visuals', href: '#visualizations' },
            { label: 'Tech Stack', href: '#stack' },
          ],
          cta: { label: 'work.', href: '#projects' },
        },
        {
          title: 'elsewhere',
          links: [
            { label: 'GitHub', href: PROFILE.githubUrl },
            { label: 'LinkedIn', href: PROFILE.linkedinUrl },
            {
              label: 'Resume',
              onClick: handleResumeAction,
            },
          ],
          cta: { label: 'talk.', href: `mailto:${PROFILE.email}` },
        },
      ]}
      sideLinks={[
        {
          icon: 'doc',
          label: 'resume',
          onClick: handleResumeAction,
        },
        { icon: 'github', label: 'github', href: PROFILE.githubUrl },
      ]}
      chat={{ label: 'say hi', href: `mailto:${PROFILE.email}` }}
      copyright="© 2026 Aqverion · Akash Singh"
      credit="designed & engineered in mumbai"
      handle={{ label: `@${PROFILE.githubHandle}`, href: PROFILE.githubUrl }}
    />
  );
}

