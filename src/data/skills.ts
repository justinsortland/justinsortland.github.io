import type { SkillGroup } from '@/lib/types';

// Verified skills. Shared by the Skills section and the voxel Skills building.
export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    name: 'Languages',
    description: 'Programming and query languages',
    color: 'accent',
    skills: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'C++', 'C', 'Dart'],
  },
  {
    id: 'frameworks',
    name: 'Frameworks & Libraries',
    description: 'Application, machine learning, and testing frameworks',
    color: 'violet',
    skills: ['React', 'Next.js', 'Node.js', 'Anthropic SDK', 'PyTorch', 'Streamlit', 'Flask', 'Flutter', 'Vitest'],
  },
  {
    id: 'data-infra',
    name: 'Databases & Infrastructure',
    description: 'Data stores, cloud platforms, and deployment',
    color: 'amber',
    skills: ['PostgreSQL', 'Snowflake', 'AWS', 'Apache Airflow', 'Supabase', 'Railway', 'Vercel'],
  },
  {
    id: 'tools',
    name: 'Developer Tools',
    description: 'Version control, CI, and development tooling',
    color: 'emerald',
    skills: ['Git', 'GitHub Actions', 'Linux', 'FFmpeg', 'Claude Code'],
  },
];
