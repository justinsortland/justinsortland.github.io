import Link from 'next/link';
import { getProjects } from '@/lib/content';
import type { Project } from '@/lib/types';
import { ArrowRightIcon } from '@/components/icons';
import { ProjectActions } from '@/components/ProjectActions';

function ComparisonTable({ comparison }: { comparison: NonNullable<Project['comparison']> }) {
  const [label, ...columns] = comparison.columns;
  return (
    <table className="w-full text-left tabular-nums">
      <caption className="caption-bottom pt-3 text-left text-sm text-graph-400">{comparison.caption}</caption>
      <thead>
        <tr className="border-b border-graph-500 text-sm text-graph-400">
          <th scope="col" className="py-2.5 pr-3 font-medium">{label}</th>
          {columns.map((c) => (
            <th key={c} scope="col" className="py-2.5 pl-3 text-right font-medium">{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {comparison.rows.map(([name, ...values], i) => (
          <tr key={name} className={`border-b border-graph-600 ${i === 0 ? 'text-graph-100 font-medium' : 'text-graph-300'}`}>
            <th scope="row" className="py-3 pr-3 text-[15px] font-medium whitespace-nowrap">{name}</th>
            {values.map((v, j) => (
              <td
                key={j}
                className={`py-3 pl-3 text-right text-[15px] whitespace-nowrap ${
                  i === 0 && j === values.length - 1 ? 'text-accent' : ''
                }`}
              >
                {v}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LeadProject({ project }: { project: Project }) {
  return (
    <article className="grid lg:grid-cols-12 gap-x-8 gap-y-8 border-t border-graph-600 py-10 md:py-12">
      <div className="lg:col-span-7">
        <p className="text-sm text-graph-400">
          {project.type === 'research' ? 'Research' : 'Project'}, {project.dateDisplay}
        </p>
        <h3 className="mt-3 font-display text-2xl md:text-[1.75rem] font-semibold leading-tight text-graph-100">
          {project.title}
        </h3>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-graph-300">{project.description}</p>
        {project.highlights && (
          <ul className="mt-4 max-w-xl list-disc space-y-1.5 pl-[1.1rem] text-[15px] leading-relaxed text-graph-300 marker:text-graph-500">
            {project.highlights.map((h) => (
              <li key={h} className="pl-1">{h}</li>
            ))}
          </ul>
        )}
        <div className="mt-6">
          <ProjectActions project={project} caseStudyLink />
        </div>
      </div>
      {project.comparison && (
        <div className="lg:col-span-5 min-w-0">
          <ComparisonTable comparison={project.comparison} />
        </div>
      )}
    </article>
  );
}

function CompactProject({ project }: { project: Project }) {
  return (
    <article className="border-t border-graph-600 pt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-lg font-semibold text-graph-100">{project.shortTitle ?? project.title}</h3>
        <p className="shrink-0 text-sm text-graph-400">{project.dateDisplay}</p>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-graph-300">{project.description}</p>
      <div className="mt-2 flex gap-6">
        <Link href={`/projects/${project.slug}`} className="text-link">
          Case Study<span className="sr-only">: {project.shortTitle ?? project.title}</span>
        </Link>
        {project.github && (
          <a href={project.github} target="_blank" rel="noopener noreferrer" className="text-link">
            GitHub<span className="sr-only">: {project.shortTitle ?? project.title}</span>
          </a>
        )}
      </div>
    </article>
  );
}

/** Everything after the featured product: one lead research project, then compact rows. */
export async function ProjectsSection() {
  const [, lead, ...rest] = await getProjects();
  if (!lead) return null;

  return (
    <section id="selected-projects" className="section bg-graph-900">
      <div className="section-container">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="section-title">Selected Projects &amp; Research</h2>
          <Link href="/projects" className="text-link">
            View all projects
            <ArrowRightIcon />
          </Link>
        </div>

        <LeadProject project={lead} />

        {rest.length > 0 && (
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-9">
            {rest.map((p) => (
              <CompactProject key={p.slug} project={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
