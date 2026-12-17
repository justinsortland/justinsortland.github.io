import { skillGroups } from '@/data/skills';

export function SkillsSection() {
  return (
    <section id="skills" className="bg-graph-800 pb-16 pt-12 md:pb-20 md:pt-14">
      <div className="section-container">
        <div className="row-grid gap-y-6">
          <h2 className="row-label font-display text-2xl font-bold tracking-tight text-graph-100">Technical Skills</h2>

          <dl className="row-content">
            {skillGroups.map((group) => (
              <div
                key={group.id}
                className="grid gap-x-8 gap-y-1 border-t border-graph-600 py-4 first:border-t-0 first:pt-0 last:pb-0 md:first:pt-1 sm:grid-cols-3"
              >
                <dt className="text-[15px] font-semibold text-graph-100">{group.name}</dt>
                <dd className="text-[15px] leading-relaxed text-graph-300 sm:col-span-2">{group.skills.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
