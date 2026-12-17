export interface Screenshot {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface Project {
  slug: string;
  title: string;
  /** Used where the full title is too long, e.g. compact homepage rows */
  shortTitle?: string;
  description: string;
  longDescription?: string;
  type: 'research' | 'engineering' | 'open-source';
  featured: boolean;
  /** Display order; lower = more prominent */
  priority?: number;
  /** Which voxel-world building this project belongs to */
  voxelZone?: string;
  technologies: string[];
  tags: string[];
  /** Titled engineering points shown in the featured section */
  pillars?: { title: string; body: string }[];
  /** Concise bullets shown on the homepage for the lead research project */
  highlights?: string[];
  /** Small results table shown beside the lead research project */
  comparison?: { caption: string; columns: string[]; rows: string[][] };
  github?: string;
  /** Product website, rendered as "Visit Website" */
  website?: string;
  /** Interactive demo, rendered as "Try Interactive Demo" */
  demo?: string;
  /** Recorded walkthrough (e.g. YouTube), rendered as "Watch Walkthrough" */
  video?: string;
  /** Real application screenshot shown in the featured section, and on mobile case studies */
  screenshot?: Screenshot;
  /** Wider screenshot used on larger screens */
  caseStudyScreenshot?: Screenshot;
  paper?: string;
  date: string;
  /** Human-readable date or range shown on cards, e.g. "2026" or "Oct 2024 – Jun 2025" */
  dateDisplay?: string;
  image?: string;
  problem?: string;
  approach?: string;
  results?: string;
  /** Long-form markdown rendered on the project detail page */
  content?: string;
}

/** Display names for `Project.type` */
export const CATEGORY_LABEL: Record<Project['type'], string> = {
  research: 'Research',
  engineering: 'Engineering',
  'open-source': 'Open Source',
};

export interface Experience {
  slug: string;
  company: string;
  role: string;
  location: string;
  period: string;
  description: string;
  highlights: string[];
  technologies: string[];
  type: 'independent' | 'full-time' | 'internship' | 'research' | 'freelance';
  /** Which voxel-world building this experience entry belongs to */
  voxelZone?: string;
}

export interface Course {
  code: string;
  title: string;
}

export interface CourseTrack {
  id: string;
  label: string;
  courses: Course[];
}

export interface SkillGroup {
  id: string;
  name: string;
  description: string;
  /** Accent color key (currently unused by the Skills section) */
  color: string;
  skills: string[];
}
