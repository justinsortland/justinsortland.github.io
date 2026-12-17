import Link from 'next/link';
import { getProjects } from '@/lib/content';
import { CATEGORY_LABEL } from '@/lib/types';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/projects/',
  title: 'Projects',
  description: 'Engineering and research projects by Justin Sortland, including Counterparty, an AI-powered permit review platform.',
});

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="min-h-screen bg-graph-900 pt-28 pb-20">
      <div className="section-container">
        <h1 className="section-title mb-9">Projects</h1>

        <ul className="border-t border-graph-600">
          {projects.map((project) => (
            <li key={project.slug} className="border-b border-graph-600">
              <Link href={`/projects/${project.slug}`} className="row-grid group py-8">
                <div className="row-label mb-3 md:mb-0 md:pt-1 flex gap-x-3 md:block text-sm text-graph-400">
                  <p className="font-medium text-graph-200">{project.dateDisplay}</p>
                  <p className="md:mt-1">{CATEGORY_LABEL[project.type]}</p>
                </div>
                <div className="row-content">
                  <h2 className="font-display text-xl md:text-2xl font-semibold leading-tight text-graph-100 group-hover:text-accent transition-colors">
                    {project.title}
                  </h2>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-graph-300">{project.description}</p>
                  <p className="mt-3 text-sm text-graph-400">{project.technologies.slice(0, 5).join(', ')}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
