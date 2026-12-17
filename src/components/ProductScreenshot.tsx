import type { Project } from '@/lib/types';
import { ScreenshotLightbox } from './ScreenshotLightbox';

/** Wide product screenshot on larger screens, and the taller, more legible one on phones. */
export function ProductScreenshot({ project }: { project: Project }) {
  const wide = project.caseStudyScreenshot ?? project.screenshot;
  const tall = project.screenshot ?? wide;
  if (!wide || !tall) return null;

  return (
    <>
      <div className="hidden sm:block">
        <ScreenshotLightbox {...wide} />
      </div>
      <div className="sm:hidden">
        <ScreenshotLightbox {...tall} />
      </div>
    </>
  );
}
