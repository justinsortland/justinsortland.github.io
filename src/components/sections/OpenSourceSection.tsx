import { openSource, type OpenSourceContribution } from '@/data/openSource';
import { ExternalIcon } from '@/components/icons';

const STATUS_LABEL: Record<OpenSourceContribution['status'], string> = {
  Open: 'Open pull request',
  Merged: 'Merged',
};

export function OpenSourceSection() {
  return (
    <section id="open-source" className="section bg-graph-800">
      <div className="section-container">
        <div className="mb-9">
          <h2 className="section-title">Open Source</h2>
          <p className="section-subtitle">
            Contributing to vLLM, an open-source engine for LLM inference and serving.
          </p>
        </div>

        {openSource.map((pr) => (
          <article key={pr.url} className="grid lg:grid-cols-12 gap-x-8 gap-y-8 border-t border-graph-500 pt-9">
            <div className="lg:col-span-6">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-graph-400">
                <span>
                  {pr.repo} #{pr.number}
                </span>
                <span className="inline-flex items-center gap-2 text-graph-200">
                  <span
                    className={`h-2 w-2 rounded-full ${pr.status === 'Merged' ? 'bg-violet' : 'border-2 border-accent'}`}
                    aria-hidden="true"
                  />
                  {STATUS_LABEL[pr.status]}
                </span>
              </p>
              <h3 className="mt-3 font-display text-2xl md:text-[1.75rem] font-semibold leading-tight text-graph-100">
                {pr.title}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-graph-300">{pr.description}</p>
              <a href={pr.url} target="_blank" rel="noopener noreferrer" className="btn-secondary gap-2 mt-6">
                View Pull Request
                <ExternalIcon />
              </a>
            </div>

            <dl className="lg:col-span-5 lg:col-start-8 space-y-5">
              {pr.details.map((d) => (
                <div key={d.label}>
                  <dt className="text-[15px] font-semibold text-graph-100">{d.label}</dt>
                  <dd className="mt-1 text-[15px] leading-relaxed text-graph-300 [overflow-wrap:anywhere]">{d.text}</dd>
                </div>
              ))}
              <div>
                <dt className="sr-only">Technologies</dt>
                <dd className="text-sm text-graph-400">{pr.tags.join(', ')}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
