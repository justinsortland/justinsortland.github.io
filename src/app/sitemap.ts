import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

// Generated once at build time for the static export
export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return ['/', '/projects/', '/experience/', ...projects.map((p) => `/projects/${p.slug}/`)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
