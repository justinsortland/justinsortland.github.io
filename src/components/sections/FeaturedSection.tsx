import Link from 'next/link';
import { getProjects } from '@/lib/content';
import { CounterpartyMark, ArrowRightIcon } from '@/components/icons';
import { ProductScreenshot } from '@/components/ProductScreenshot';
import { ProjectActions } from '@/components/ProjectActions';

/** The main product showcase. Keeps the #projects anchor that existing links use. */
export async function FeaturedSection() {
  const [project] = await getProjects(); // priority-sorted; Counterparty is first
  if (!project) return null;

  return (
    <section id="projects" className="section bg-graph-800" aria-labelledby="featured-title">
      <div className="section-container">
        <div className="flex flex-col gap-x-10 gap-y-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-graph-400 mb-4">Featured work</p>
            <h2 id="featured-title" className="section-title flex items-center gap-3.5">
              <CounterpartyMark />
              {project.title}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-graph-200 max-w-xl">{project.description}</p>
          </div>
          <div className="shrink-0">
            <ProjectActions project={project} caseStudyLink />
          </div>
        </div>

        <div className="mt-9 md:mt-11">
          <ProductScreenshot project={project} />
        </div>

        {project.pillars && (
          <div className="mt-10 md:mt-12 grid md:grid-cols-3 gap-x-8 gap-y-7">
            {project.pillars.map((p) => (
              <div key={p.title}>
                <h3 className="font-display text-lg font-semibold text-graph-100">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-graph-300">{p.body}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-9 flex flex-col gap-x-8 gap-y-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-graph-400">{project.technologies.slice(0, 6).join(', ')}</p>
          <Link href={`/projects/${project.slug}/#evaluation`} className="text-link shrink-0">
            How I evaluate the model
            <ArrowRightIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}
