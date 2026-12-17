import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProjectBySlug, getProjects } from '@/lib/content';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { ProductScreenshot } from '@/components/ProductScreenshot';
import { ProjectActions } from '@/components/ProjectActions';
import { ArrowRightIcon, CounterpartyMark } from '@/components/icons';
import { CATEGORY_LABEL } from '@/lib/types';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const data = await getProjectBySlug(params.slug);
  if (!data) return { title: 'Project Not Found' };
  return pageMetadata({ path: `/projects/${params.slug}/`, title: data.project.title, description: data.project.description });
}

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const data = await getProjectBySlug(params.slug);
  if (!data) notFound();

  const { project, content } = data;
  const projects = await getProjects();
  const relatedProjects = projects
    .filter(p => p.slug !== project.slug && p.tags.some(t => project.tags.includes(t)))
    .slice(0, 2);

  const summary = [
    { label: 'Problem', text: project.problem },
    { label: 'Approach', text: project.approach },
    { label: 'Results', text: project.results },
  ].filter((s) => s.text);

  return (
    <div className="min-h-screen bg-graph-900 pt-24 pb-20">
      <article className="section-container">
        <Link href="/projects" className="text-link text-graph-300 mb-8">
          <ArrowRightIcon className="w-3.5 h-3.5 rotate-180" />
          All projects
        </Link>

        <header className="max-w-3xl">
          <p className="text-sm text-graph-400">
            {CATEGORY_LABEL[project.type]}
            {project.dateDisplay && `, ${project.dateDisplay}`}
          </p>
          <h1 className="mt-3 flex items-center gap-4 font-display text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] text-graph-100 [overflow-wrap:anywhere]">
            {project.slug === 'counterparty' && <CounterpartyMark className="w-12 h-12" />}
            {project.title}
          </h1>
          <p className="mt-5 mb-8 text-lg leading-relaxed text-graph-200">{project.description}</p>
          <ProjectActions project={project} />
        </header>

        <div className="mt-12">
          <ProductScreenshot project={project} />
        </div>

        <div className="mt-12 grid lg:grid-cols-12 gap-x-8 gap-y-14">
          {/* min-w-0 lets wide code blocks and tables scroll inside the column instead of stretching it */}
          <div className="lg:col-span-8 min-w-0 max-w-[44rem]">
            {summary.length > 0 && (
              <dl className="mb-14 border-b border-graph-600">
                {summary.map((s) => (
                  <div key={s.label} className="grid sm:grid-cols-[7rem_1fr] gap-x-6 gap-y-1.5 border-t border-graph-600 py-5">
                    <dt className="font-display font-semibold text-graph-100">{s.label}</dt>
                    <dd className="leading-relaxed text-graph-200">{s.text}</dd>
                  </div>
                ))}
              </dl>
            )}
            <MarkdownRenderer content={content} />
          </div>

          <aside className="lg:col-span-3 lg:col-start-10 space-y-9 lg:sticky lg:top-28 lg:self-start">
            <div>
              <h2 className="font-display font-semibold text-graph-100">Tech stack</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-graph-300">{project.technologies.join(', ')}</p>
            </div>
            {relatedProjects.length > 0 && (
              <div>
                <h2 className="font-display font-semibold text-graph-100">Related projects</h2>
                <ul className="mt-2 space-y-4">
                  {relatedProjects.map((rp) => (
                    <li key={rp.slug}>
                      <Link href={`/projects/${rp.slug}`} className="text-link">
                        {rp.shortTitle ?? rp.title}
                      </Link>
                      <p className="text-sm leading-relaxed text-graph-400">{rp.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </article>
    </div>
  );
}
