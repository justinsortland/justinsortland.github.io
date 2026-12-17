import { LegacyRedirect } from '@/components/LegacyRedirect';
import { legacyMetadata } from '@/lib/site';

// Retired URL, kept so old links still land somewhere useful
export const metadata = legacyMetadata('/blog/');

export default function Page() {
  return <LegacyRedirect to="/blog/" label="the blog archive" />;
}
