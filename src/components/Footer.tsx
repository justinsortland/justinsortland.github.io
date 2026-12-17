import Link from 'next/link';
import { Logo } from './Logo';

const siteLinks = [
  { name: 'Projects', href: '/#projects' },
  { name: 'Experience', href: '/#experience' },
  { name: 'Open Source', href: '/#open-source' },
  { name: 'Research', href: '/#selected-projects' },
  { name: 'Education', href: '/#education' },
  { name: 'Skills', href: '/#skills' },
];

const contactLinks = [
  { name: 'Email', href: 'mailto:jssortland20@gmail.com' },
  { name: 'LinkedIn', href: 'https://linkedin.com/in/justinsortland' },
  { name: 'GitHub', href: 'https://github.com/justinsortland' },
  { name: 'Resume', href: '/resume.pdf' },
];

const linkClass = 'inline-block py-1.5 text-[15px] text-graph-300 hover:text-accent transition-colors';

export function Footer() {
  return (
    <footer className="border-t border-graph-600 bg-graph-900">
      <div className="section-container py-12">
        <div className="row-grid gap-y-9">
          <div className="md:col-span-6">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <Logo />
              <span className="font-display font-bold text-lg text-graph-100 group-hover:text-accent transition-colors">
                Justin Sortland
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-graph-400">
              Software engineer building AI applications and the infrastructure behind them.
            </p>
            <p className="mt-5 text-sm text-graph-400">© {new Date().getFullYear()} Justin Sortland</p>
          </div>

          <nav aria-label="Footer" className="md:col-span-6 grid grid-cols-3 gap-x-8">
            <ul className="col-span-2 grid grid-cols-2 gap-x-8 content-start">
              {siteLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className={linkClass}>{link.name}</Link>
                </li>
              ))}
            </ul>
            <ul>
              {contactLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    {...(link.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                    className={linkClass}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
