import type { Experience } from '@/lib/types';

// Wrap the few words worth scanning for in **double asterisks** to emphasize them.
export const experience: Experience[] = [
  // ─── Independent ──────────────────────────────────────────────────────────────
  {
    slug: 'counterparty',
    company: 'Counterparty',
    role: 'Independent Software Engineer',
    location: 'Remote',
    period: 'Mar 2026 – Present',
    description:
      'An independent product that I design, build, and operate on my own.',
    highlights: [
      'Own the product from design through production, including authentication, private file storage, database access controls, and account deletion across three systems.',
      'Built a PostgreSQL-backed review queue with automatic retries, job recovery, and ownership checks that prevent late workers from overwriting newer results.',
    ],
    technologies: [
      'TypeScript',
      'Next.js',
      'PostgreSQL',
      'Supabase',
      'Playwright',
    ],
    type: 'independent',
    voxelZone: 'experience-office',
  },

  // ─── Full-Time ────────────────────────────────────────────────────────────────
  {
    slug: 'northern-trust-swe',
    company: 'Northern Trust',
    role: 'Software Engineer',
    location: 'Chicago, IL',
    period: 'Jul 2025 – Mar 2026',
    description:
      'Built internal data tools and Snowflake infrastructure for the Asset Management technology group.',
    highlights: [
      'Built two Streamlit applications for **eight operations analysts** who previously used hand-written SQL to correct Snowflake records.',
      'After observing analysts use the first release, added bulk corrections that reduced a typical session from **approximately 10 minutes to 2 minutes**.',
      "Traced slow filter changes to a full-table dropdown query. Cached dropdown values and fetched matching records on selection, reducing median filter latency from **approximately 8 seconds to under 1 second** across the team's 10 most common selections.",
      'Wrote regression tests comparing original and revised query results and monitored query timings during rollout.',
    ],
    technologies: [
      'Python',
      'Snowflake',
      'Streamlit',
      'SQL',
    ],
    type: 'full-time',
    voxelZone: 'experience-office',
  },

  // ─── Research ─────────────────────────────────────────────────────────────────
  {
    slug: 'northwestern-ra',
    company: 'Northwestern University',
    role: 'Machine Learning Research Engineer (University Research)',
    location: 'Evanston, IL',
    period: 'Oct 2024 – Jun 2025',
    description:
      'ML research studying the effect of Sharpness-Aware Minimization on state-space vision models.',
    highlights: [
      'Integrated Sharpness-Aware Minimization (SAM optimizer) into the VisionMamba training pipeline',
      'Ran controlled ablations on MNIST, CIFAR-10, and CIFAR-100 comparing SAM vs. AdamW baseline',
      'Improved CIFAR-100 Top-1 accuracy from 71.36% to 75.13% with SAM training',
    ],
    technologies: [
      'Python',
      'PyTorch',
      'CUDA',
      'VisionMamba',
      'CIFAR-100',
    ],
    type: 'research',
    voxelZone: 'experience-office',
  },

  // ─── Internship ───────────────────────────────────────────────────────────────
  {
    slug: 'northern-trust-intern',
    company: 'Northern Trust',
    role: 'Software Engineering Intern',
    location: 'Chicago, IL',
    period: 'Jun 2024 – Aug 2024',
    description:
      'Interned on the data engineering team, building notification infrastructure and Snowflake data pipelines.',
    highlights: [
      'Built a Python notification framework to flag workflow failures',
      'Wrote Airflow DAGs for automated data sanitization and publishing workflows',
      'Contributed to SQL and Snowflake database infrastructure used across the team',
    ],
    technologies: [
      'Python',
      'Snowflake',
      'Apache Airflow',
      'SQL',
    ],
    type: 'internship',
    voxelZone: 'experience-office',
  },

  // ─── Teaching ─────────────────────────────────────────────────────────────────
  {
    slug: 'northwestern-ta',
    company: 'Northwestern University',
    role: 'Undergraduate Teaching Assistant',
    location: 'Evanston, IL',
    period: 'Mar 2024 – Jun 2024',
    description:
      'TA for undergraduate CS courses, supporting students through office hours and written channels.',
    highlights: [
      'Held weekly office hours, reviewed student code, and helped students with cloud infrastructure and service design questions.',
    ],
    technologies: ['Python', 'Git'],
    type: 'research',
    voxelZone: 'experience-office',
  },
];
