import { getExperience } from '@/lib/content';
import { ExperienceList } from '@/components/ExperienceList';

export async function ExperienceSection() {
  const experiences = await getExperience();

  return (
    <section id="experience" className="section bg-graph-900">
      <div className="section-container">
        <h2 className="section-title mb-9">Experience</h2>
        <ExperienceList experiences={experiences} headingLevel="h3" />
      </div>
    </section>
  );
}
