import Link from 'next/link';
import type { Project } from '@/lib/types';
import { ArrowRightIcon, ExternalIcon, GitHubIcon } from './icons';

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

/**
 * Project links in three tiers: the demo is the one solid button, case study
 * and code are outlined, and the website and walkthrough are text links.
 */
export function ProjectActions({ project, caseStudyLink = false }: { project: Project; caseStudyLink?: boolean }) {
  const { demo, github, website, video } = project;
  if (!demo && !github && !website && !video && !caseStudyLink) return null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        {demo && (
          <a href={demo} {...external} className="btn-primary gap-2 col-span-2">
            Try Interactive Demo
            <ExternalIcon />
          </a>
        )}
        {caseStudyLink && (
          <Link href={`/projects/${project.slug}`} className="btn-secondary gap-2">
            Case Study
            <ArrowRightIcon />
          </Link>
        )}
        {github && (
          <a href={github} {...external} className={`btn-secondary gap-2 ${caseStudyLink ? '' : 'col-span-2'}`}>
            <GitHubIcon />
            GitHub
          </a>
        )}
      </div>
      {(website || video) && (
        <div className="flex flex-wrap gap-x-6">
          {website && (
            <a href={website} {...external} className="text-link">
              Website
              <ExternalIcon />
            </a>
          )}
          {video && (
            <a href={video} {...external} className="text-link">
              Watch Walkthrough
              <ExternalIcon />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
