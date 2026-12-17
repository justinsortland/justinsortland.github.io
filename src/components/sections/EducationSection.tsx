import { courseTracks } from '@/data/classes';

const courseCount = courseTracks.reduce((n, t) => n + t.courses.length, 0);

export function EducationSection() {
  return (
    <section id="education" className="bg-graph-800 pt-16 md:pt-20">
      <div className="section-container">
        <div className="row-grid gap-y-6">
          <h2 className="row-label font-display text-2xl font-bold tracking-tight text-graph-100">Education</h2>

          <div className="row-content">
            <h3 className="font-display text-2xl font-semibold leading-tight text-graph-100">Northwestern University</h3>
            <p className="mt-1.5 text-base text-graph-200">BS/MS in Computer Science</p>

            {/* Keeps the #classes anchor that existing links and the voxel world use */}
            <details id="classes" className="group mt-5 scroll-mt-28">
              <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded py-1.5 text-[15px] font-medium text-graph-200 transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
                <svg
                  className="h-3.5 w-3.5 transition-transform group-open:rotate-90"
                  fill="none"
                  viewBox="0 0 16 16"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 3.5L10.5 8 6 12.5" />
                </svg>
                Selected coursework ({courseCount} courses)
              </summary>
              <div className="mt-5 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                {courseTracks.map((track) => (
                  <div key={track.id}>
                    <h4 className="text-[15px] font-semibold text-graph-100">{track.label}</h4>
                    <ul className="mt-2.5 space-y-2">
                      {track.courses.map((course) => (
                        <li key={course.code} className="text-[15px] leading-snug text-graph-300">
                          {course.title} <span className="whitespace-nowrap text-sm text-graph-400">{course.code}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
