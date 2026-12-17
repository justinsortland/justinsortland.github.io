import { ExternalIcon } from '@/components/icons';

const EMAIL = 'jssortland20@gmail.com';

const LINKS = [
  { label: 'LinkedIn', href: 'https://linkedin.com/in/justinsortland' },
  { label: 'GitHub', href: 'https://github.com/justinsortland' },
  { label: 'Resume', href: '/resume.pdf' },
];

export function ContactSection() {
  return (
    <section id="contact" className="section bg-graph-900">
      <div className="section-container">
        <div className="row-grid gap-y-6">
          <h2 className="row-label font-display text-2xl font-bold tracking-tight text-graph-100">Contact</h2>

          <div className="row-content">
            <p className="max-w-2xl text-lg leading-relaxed text-graph-200">
              I&apos;m looking for software engineering and applied AI roles where
              I can build products, work on challenging technical problems,
              and take ownership of features from design through deployment.
            </p>
            <p className="mt-3 text-[15px] text-graph-400">
              Open to relocation: San Francisco, New York City, or remote.
            </p>

            <div className="mt-7 flex flex-col items-start gap-x-8 gap-y-4 sm:flex-row sm:items-center">
              <a href={`mailto:${EMAIL}`} className="btn-primary">
                {EMAIL}
              </a>
              <div className="flex flex-wrap gap-x-6">
                {LINKS.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="text-link">
                    {link.label}
                    <ExternalIcon />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
