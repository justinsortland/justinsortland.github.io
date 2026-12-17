import type { Metadata } from 'next';

export const SITE_URL = 'https://justinsortland.github.io';
export const SITE_NAME = 'Justin Sortland';
export const DEFAULT_TITLE = 'Justin Sortland | Software Engineer';
export const DEFAULT_DESCRIPTION =
  'Software engineer building AI applications and the infrastructure behind them. Northwestern University BS/MS in Computer Science.';

const OG_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Justin Sortland, Software Engineer, Applied AI & Infrastructure, beside the voxel campus from his portfolio',
};

/**
 * Canonical URL plus Open Graph and Twitter tags for one page. Next.js replaces
 * rather than merges these objects in child routes, so each page sets them in full.
 * Paths end in a slash to match the static export's trailingSlash setting.
 */
export function pageMetadata({ path, title, description }: { path: string; title?: string; description?: string }): Metadata {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;
  const desc = description ?? DEFAULT_DESCRIPTION;
  return {
    ...(title && { title }),
    ...(description && { description }),
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description: desc,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: desc,
      images: [OG_IMAGE.url],
    },
  };
}

/** Metadata for a retired URL: kept out of search results, pointing at its replacement */
export function legacyMetadata(to: string): Metadata {
  return {
    title: 'Page moved',
    alternates: { canonical: to },
    robots: { index: false, follow: true },
  };
}
