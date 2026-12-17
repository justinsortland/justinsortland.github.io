import type { Experience } from '@/lib/types';

/** Renders **emphasis** markers from the data file as <strong>. */
function Emphasized({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, i) =>
        i % 2 ? (
          <strong key={i} className="font-semibold text-graph-100">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

interface ExperienceListProps {
  experiences: Experience[];
  /** h3 inside the homepage section, h2 on the standalone page */
  headingLevel: 'h2' | 'h3';
  /** Show the stack for every role instead of only the most recent ones */
  showAllTechnologies?: boolean;
}

const MAJOR_TYPES: Experience['type'][] = ['independent', 'full-time'];

/** Chronological rows: dates on the left, work on the right. Recent engineering roles carry more weight. */
export function ExperienceList({ experiences, headingLevel: Heading, showAllTechnologies = false }: ExperienceListProps) {
  return (
    <ol className="border-t border-graph-600">
      {experiences.map((exp) => {
        const major = MAJOR_TYPES.includes(exp.type);
        const single = exp.highlights.length === 1;

        return (
          <li key={exp.slug} className={`row-grid border-b border-graph-600 ${major ? 'py-9 md:py-10' : 'py-7'}`}>
            <div className="row-label mb-3 md:mb-0 md:pt-1 text-sm text-graph-400 flex flex-wrap gap-x-3 md:block">
              <p className="text-graph-200 font-medium tabular-nums">{exp.period}</p>
              <p className="md:mt-1">{exp.location}</p>
              {exp.type === 'independent' && <p className="md:mt-1 text-accent">Independent project</p>}
            </div>

            <div className="row-content">
              <Heading
                className={`font-display font-semibold text-graph-100 leading-tight ${
                  major ? 'text-2xl' : 'text-lg'
                }`}
              >
                {exp.company}
                <span
                  className={`block mt-1 font-sans font-medium text-graph-300 ${major ? 'text-base' : 'text-[15px]'}`}
                >
                  {exp.role}
                </span>
              </Heading>

              {single ? (
                <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-graph-300">
                  <Emphasized text={exp.highlights[0]} />
                </p>
              ) : (
                <ul
                  className={`max-w-3xl list-disc pl-[1.1rem] marker:text-graph-500 text-graph-300 leading-relaxed ${
                    major ? 'mt-5 space-y-3 text-base' : 'mt-3 space-y-1.5 text-[15px]'
                  }`}
                >
                  {exp.highlights.map((h) => (
                    <li key={h} className="pl-1">
                      <Emphasized text={h} />
                    </li>
                  ))}
                </ul>
              )}

              {(major || showAllTechnologies) && (
                <p className={`text-sm text-graph-400 ${major ? 'mt-5' : 'mt-3'}`}>{exp.technologies.join(', ')}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
