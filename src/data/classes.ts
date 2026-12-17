import type { CourseTrack } from '@/lib/types';

// Transcript-verified selection. Shared by the Coursework section and the
// voxel Classes building, so edit here only.
export const courseTracks: CourseTrack[] = [
  {
    id: 'systems',
    label: 'Systems & Engineering',
    courses: [
      { code: 'CS 343', title: 'Operating Systems' },
      { code: 'CS 345', title: 'Distributed Systems' },
      { code: 'CS 310', title: 'Scalable Software Architecture' },
      { code: 'CS 340', title: 'Introduction to Networking' },
    ],
  },
  {
    id: 'ml',
    label: 'Machine Learning & AI',
    courses: [
      { code: 'CS 449', title: 'Deep Learning' },
      { code: 'CS 474', title: 'Probabilistic Graphical Models' },
      { code: 'CS 416', title: 'Mathematical Machine Learning' },
      { code: 'CS 349', title: 'Machine Learning' },
    ],
  },
  {
    id: 'theory',
    label: 'Mathematics & Theory',
    courses: [
      { code: 'CS 336', title: 'Design and Analysis of Algorithms' },
      { code: 'CS 496', title: 'Modern Discrete Probability' },
      { code: 'IEMS 302', title: 'Probability' },
      { code: 'CS 462', title: 'Quantum Computing' },
    ],
  },
];
