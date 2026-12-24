import { useState, type FormEvent } from 'react';
import { ArrowUp, Check, Download, Mail, MapPin, Send } from 'lucide-react';
import { PROFILE, triggerResumeDownload } from '../data/portfolio';
import { GithubIcon, LinkedinIcon } from './Icons';

export function ContactFooter() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'sent'>('idle');
  const [errorText, setErrorText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMsg) {
      setStatus('error');
      setErrorText('Please complete your name, email, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus('error');
      setErrorText('Please enter a valid email address.');
      return;
    }

    setStatus('sent');
    setErrorText('');

    const subject = encodeURIComponent(`Portfolio inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMsg}`,
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <section
        id="contact"
        className="border-b py-20 sm:py-24"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Contact details column */}
            <div className="lg:col-span-5">
              <p className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>
                Get in touch
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-4"
                style={{ color: 'var(--text-primary)' }}
              >
                Contact Me
              </h2>
              <p className="text-base leading-relaxed mb-10" style={{ color: 'var(--text-secondary)' }}>
                Open to full-time Data Science roles, freelance ML projects, and collaborations.
              </p>

              <dl
                className="border-t"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div
                  className="py-4 border-b flex items-center justify-between gap-4"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <dt className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </dt>
                  <dd className="text-sm font-medium truncate">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="hover:underline underline-offset-4"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {PROFILE.email}
                    </a>
                  </dd>
                </div>

                <div
                  className="py-4 border-b flex items-center justify-between gap-4"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <dt className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    <MapPin className="w-3.5 h-3.5" />
                    Location
                  </dt>
                  <dd className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {PROFILE.location}
                  </dd>
                </div>

                <div
                  className="py-4 border-b flex items-center justify-between gap-4"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <dt className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    <GithubIcon className="w-3.5 h-3.5" />
                    GitHub
                  </dt>
                  <dd className="text-sm font-medium">
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline underline-offset-4"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {PROFILE.githubHandle}
                    </a>
                  </dd>
                </div>

                <div
                  className="py-4 border-b flex items-center justify-between gap-4"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <dt className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    <LinkedinIcon className="w-3.5 h-3.5" />
                    LinkedIn
                  </dt>
                  <dd className="text-sm font-medium truncate">
                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline underline-offset-4"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {PROFILE.linkedinHandle}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Contact form column */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border p-6 sm:p-8 space-y-5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold mb-2"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (status !== 'idle') setStatus('idle');
                      }}
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 text-sm rounded-lg border outline-none transition-colors"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold mb-2"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status !== 'idle') setStatus('idle');
                      }}
                      placeholder="your@email.com"
                      className="w-full px-4 py-2.5 text-sm rounded-lg border outline-none transition-colors"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold mb-2"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (status !== 'idle') setStatus('idle');
                    }}
                    placeholder="Tell me about your project or opportunity..."
                    className="w-full px-4 py-3 text-sm rounded-lg border outline-none transition-colors resize-y"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {status === 'error' && (
                  <p className="text-xs font-medium" role="alert" style={{ color: '#ef4444' }}>
                    {errorText}
                  </p>
                )}

                {status === 'sent' && (
                  <p
                    className="inline-flex items-center gap-2 text-xs font-medium"
                    role="status"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Check className="w-4 h-4" />
                    Your email draft is ready — opening your mail app to send to {PROFILE.email}.
                  </p>
                )}

                <div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg transition-colors duration-150 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    <Send className="w-4 h-4" />
                    Send Message
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="md:col-span-5">
              <p className="font-display text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                {PROFILE.fullName}
              </p>
              <p className="text-sm max-w-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
                Building intelligent systems with Python, ML, and full-stack web tech.
              </p>
              <button
                type="button"
                onClick={triggerResumeDownload}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                Download Resume
              </button>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                Navigation
              </p>
              <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <li><a href="#about" className="hover:underline underline-offset-4">About</a></li>
                <li><a href="#experience" className="hover:underline underline-offset-4">Experience</a></li>
                <li><a href="#projects" className="hover:underline underline-offset-4">Projects</a></li>
                <li><a href="#skills" className="hover:underline underline-offset-4">Skills</a></li>
                <li><a href="#contact" className="hover:underline underline-offset-4">Contact</a></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold mb-3" style={{ color: 'var(--text-muted)' }}>
                Connect
              </p>
              <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                <li>
                  <a href={`mailto:${PROFILE.email}`} className="hover:underline underline-offset-4">
                    {PROFILE.email}
                  </a>
                </li>
                <li>
                  <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4">
                    github.com/{PROFILE.githubHandle}
                  </a>
                </li>
                <li>
                  <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4">
                    {PROFILE.linkedinShortUrl}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
            <p>© 2026 Akash Singh — Built with React, Three.js &amp; Tailwind CSS</p>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 font-medium hover:underline underline-offset-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              Back to top
              <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
