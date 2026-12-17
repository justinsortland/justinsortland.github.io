import type { Project, Experience } from './types';
import { projects as projectData } from '@/data/projects';
import { experience as experienceData } from '@/data/experience';

// ─── Projects ─────────────────────────────────────────────────────────────────

export async function getProjects(): Promise<Project[]> {
  return projectData.slice().sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));
}

export async function getProjectBySlug(
  slug: string
): Promise<{ project: Project; content: string } | null> {
  const project = projectData.find((p) => p.slug === slug);
  if (!project) return null;
  return { project, content: project.content ?? '' };
}

// ─── Experience ───────────────────────────────────────────────────────────────

export async function getExperience(): Promise<Experience[]> {
  return experienceData;
}
