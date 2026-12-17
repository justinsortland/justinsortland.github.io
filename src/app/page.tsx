import { VoxelHero } from '@/components/VoxelHero';
import { FeaturedSection } from '@/components/sections/FeaturedSection';
import { ExperienceSection } from '@/components/sections/ExperienceSection';
import { OpenSourceSection } from '@/components/sections/OpenSourceSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { EducationSection } from '@/components/sections/EducationSection';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({ path: '/' });

export default function HomePage() {
  return (
    <>
      <VoxelHero />
      <FeaturedSection />
      <ExperienceSection />
      <OpenSourceSection />
      <ProjectsSection />
      <EducationSection />
      <SkillsSection />
      <ContactSection />
    </>
  );
}
