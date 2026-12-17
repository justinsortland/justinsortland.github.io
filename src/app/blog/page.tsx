import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRightIcon } from '@/components/icons';
import { pageMetadata } from '@/lib/site';

// The blog never published a post. This page answers old links and the feed.
export const metadata: Metadata = {
  ...pageMetadata({ path: '/blog/', title: 'Blog retired', description: 'The blog on this site has been retired.' }),
  robots: { index: false, follow: true },
};

export default function BlogRetiredPage() {
  return (
    <div className="section-container min-h-[60vh] pt-28 pb-20">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-graph-100">The blog has been retired</h1>
        <p className="mt-4 text-lg leading-relaxed text-graph-200">
          This site once had space for book notes and paper write-ups. No posts were published, and it won&apos;t
          receive new ones. Write-ups of my current work are on the project pages.
        </p>
        <p className="mt-3 text-[15px] text-graph-400">
          The RSS feed still exists so feed readers can see this notice, but it will not get new entries.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/projects/" className="btn-primary inline-flex items-center gap-2">
            View projects <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link href="/" className="btn-secondary">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
