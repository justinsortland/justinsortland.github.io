import { experience } from './experience';
import { courseTracks } from './classes';
import { skillGroups } from './skills';

export interface PanelSection {
  heading?: string;
  /** Secondary label shown below heading, e.g. a role name */
  subheading?: string;
  /** Date or range shown below heading/subheading, e.g. "Jul 2025 – Mar 2026" */
  date?: string;
  body?: string;
  bullets?: string[];
  tags?: string[];
}

export interface BuildingPanel {
  id: string;
  title: string;
  subtitle: string;
  /** Top-level date or range for project panels, e.g. "2026" or "Oct 2024 – Jun 2025" */
  date?: string;
  accentColor: string;
  sections: PanelSection[];
  ctaLabel: string;
  ctaTarget: string; // CSS selector, e.g. "#projects"
  /** External links shown above the CTA; the first is emphasized */
  links?: { label: string; href: string }[];
}

export const PANEL_DATA: Record<string, BuildingPanel> = {
  'counterparty-tower': {
    id: 'counterparty-tower',
    title: 'Counterparty',
    subtitle: 'AI Permit Document Review',
    date: '2026',
    accentColor: '#00d4ff',
    sections: [
      {
        heading: 'Overview',
        body: 'An AI permit document review application, independently built and deployed. It flags missing documents and conflicting details, backs findings with evidence, and tracks issues across revisions.',
      },
      {
        heading: 'Tech Stack',
        tags: ['Next.js', 'TypeScript', 'PostgreSQL', 'Anthropic Claude', 'Vercel', 'Railway', 'Supabase'],
      },
      {
        heading: 'Highlights',
        bullets: [
          'Public interactive demo with sample projects, no sign-up needed.',
          'Background reviews run on a PostgreSQL job queue with retries and crash recovery.',
          'Document checks and jurisdiction rules are resolved in code before the model runs.',
          'Verdict accuracy rose from 56.7% to 76.7% on an internal historical benchmark of 12 human-reviewed cases. This does not measure production accuracy.',
        ],
      },
    ],
    ctaLabel: 'View all projects →',
    ctaTarget: '#projects',
    links: [
      { label: 'Try Interactive Demo ↗', href: 'https://counterparty.build/demo' },
      { label: 'Visit Website ↗', href: 'https://counterparty.build' },
    ],
  },

  'spactivity-gym': {
    id: 'spactivity-gym',
    title: 'SPACtivity',
    subtitle: 'Gym Discovery App',
    date: '2023',
    accentColor: '#a855f7',
    sections: [
      {
        heading: 'Overview',
        body: 'A Flutter mobile app prototype for Northwestern students, featuring gym traffic visualization, facility discovery, equipment browsing, favorites, and map directions.',
      },
      {
        heading: 'Tech Stack',
        tags: ['Flutter', 'Dart', 'Provider', 'FL Chart', 'Google Maps', 'Apple Maps'],
      },
      {
        heading: 'Highlights',
        bullets: [
          'Gym pages show regular and special-schedule hours, amenities, equipment, and a traffic chart by hour or day of week',
          'Traffic charts used live gym data where available and estimated fallback values where historical coverage was sparse',
          'Favorites and dark mode managed with Provider; Google Maps and Apple Maps deep links for directions',
        ],
      },
    ],
    ctaLabel: 'View selected projects →',
    ctaTarget: '#selected-projects',
  },

  'ml-lab': {
    id: 'ml-lab',
    title: 'ML Research Lab',
    subtitle: 'SAM Optimization Research',
    date: 'Oct 2024 – Jun 2025',
    accentColor: '#f59e0b',
    sections: [
      {
        heading: 'SAM + VisionMamba',
        body: 'Studied whether Sharpness-Aware Minimization (SAM optimizer) improves generalization in VisionMamba, a state-space model (SSM) architecture for vision tasks, running controlled ablations across MNIST, CIFAR-10, and CIFAR-100.',
      },
      {
        heading: 'Tech Stack',
        tags: ['Python', 'PyTorch', 'CUDA', 'VisionMamba', 'Mamba', 'CIFAR-100', 'HuggingFace'],
      },
      {
        heading: 'Research Contributions',
        bullets: [
          'Integrated the SAM optimizer (dual forward-backward perturbation) into the VisionMamba training pipeline as a drop-in for AdamW',
          'Controlled ablations on MNIST, CIFAR-10, and CIFAR-100 with matched hyperparameters',
          'CIFAR-100 Top-1 improved from 71.36% to 75.13% (+3.77 percentage points over the AdamW baseline)',
        ],
      },
    ],
    ctaLabel: 'View selected projects →',
    ctaTarget: '#selected-projects',
  },

  'experience-office': {
    id: 'experience-office',
    title: 'Experience',
    subtitle: 'Work History',
    accentColor: '#3b82f6',
    sections: experience.map((e) => ({
      heading: e.company,
      subheading: e.role,
      date: e.period,
      body: e.description,
      // Panels render plain text, so drop the emphasis markers
      bullets: e.highlights.map((h) => h.replace(/\*\*/g, '')),
    })),
    ctaLabel: 'See full experience →',
    ctaTarget: '#experience',
  },

  'classes-library': {
    id: 'classes-library',
    title: 'Coursework',
    subtitle: 'Northwestern University',
    accentColor: '#7c3aed',
    sections: courseTracks.map((t) => ({
      heading: t.label,
      bullets: t.courses.map((c) => `${c.code}: ${c.title}`),
    })),
    ctaLabel: 'View coursework →',
    ctaTarget: '#classes',
  },

  'skills-workshop': {
    id: 'skills-workshop',
    title: 'Skills',
    subtitle: 'Technical Toolkit',
    accentColor: '#ea580c',
    sections: skillGroups.map((g) => ({ heading: g.name, tags: g.skills })),
    ctaLabel: 'Go to skills section →',
    ctaTarget: '#skills',
  },

  'contact-portal': {
    id: 'contact-portal',
    title: 'Contact',
    subtitle: 'Get In Touch',
    accentColor: '#00e5ff',
    sections: [
      {
        heading: "Let's Connect",
        body: "I'm looking for software engineering and applied AI roles where I can build products, work on challenging technical problems, and take ownership of features from design through deployment.",
      },
      {
        heading: 'Find Me At',
        bullets: [
          'Email: jssortland20@gmail.com',
          'GitHub: github.com/justinsortland',
          'LinkedIn: linkedin.com/in/justinsortland',
        ],
      },
    ],
    ctaLabel: 'Go to contact section →',
    ctaTarget: '#contact',
  },
};
