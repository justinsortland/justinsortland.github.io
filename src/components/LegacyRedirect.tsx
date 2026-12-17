import Link from 'next/link';

interface LegacyRedirectProps {
  /** Destination path, e.g. "/#classes" */
  to: string;
  /** Name of the destination, for the visible fallback link */
  label: string;
}

/**
 * Forwards an old URL on a static host with no server-side redirects. The meta
 * refresh works without JavaScript; the script replaces the history entry so
 * Back skips this page. Search engines see noindex and a canonical to `to`.
 */
export function LegacyRedirect({ to, label }: LegacyRedirectProps) {
  return (
    <div className="section-container flex min-h-[60vh] items-center pt-28 pb-20">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} />
      <p className="text-lg text-graph-200">
        This page has moved to{' '}
        <Link href={to} className="text-accent underline-offset-4 hover:underline">
          {label}
        </Link>
        .
      </p>
    </div>
  );
}
