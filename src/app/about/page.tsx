import { LegacyRedirect } from '@/components/LegacyRedirect';
import { legacyMetadata } from '@/lib/site';

// Retired URL, kept so old links still land somewhere useful
export const metadata = legacyMetadata('/');

export default function Page() {
  return <LegacyRedirect to="/" label="the homepage" />;
}
