import { getExperience } from '@/lib/content';
import { ExperienceList } from '@/components/ExperienceList';
import { ExternalIcon } from '@/components/icons';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/experience/',
  title: 'Experience',
  description: 'Software engineering, research, and teaching experience, including Counterparty, Northern Trust, and Northwestern University.',
});

export default async function ExperiencePage() {
  const experiences = await getExperience();

  return (
    <div className="min-h-screen bg-graph-900 pt-28 pb-20">
      <div className="section-container">
        <h1 className="section-title mb-9">Experience</h1>
        <ExperienceList experiences={experiences} headingLevel="h2" showAllTechnologies />
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="btn-primary gap-2 mt-10">
          View Resume
          <ExternalIcon />
        </a>
      </div>
    </div>
  );
}
