export interface OpenSourceContribution {
  repo: string;
  number: number;
  title: string;
  url: string;
  /** Verified against the GitHub API; update when the PR state changes. */
  status: 'Open' | 'Merged';
  /** One or two sentences: what the contribution adds */
  description: string;
  /** Short labelled facts shown beside the description */
  details: { label: string; text: string }[];
  tags: string[];
}

// Statuses last verified 2026-12-16.
export const openSource: OpenSourceContribution[] = [
  {
    repo: 'vllm-project/vllm',
    number: 60958,
    title: 'Add variable-sized all-gather support to the CPU communicator',
    url: 'https://github.com/vllm-project/vllm/pull/60958',
    status: 'Open',
    description:
      "Implements all_gatherv() for vLLM's CPU communicator, so processes holding different amounts of data can gather it across ranks.",
    details: [
      {
        label: 'Approach',
        text: 'Pads unequal per-rank inputs, gathers them with PyTorch distributed collectives on Gloo, then trims and concatenates the results in rank order.',
      },
      {
        label: 'Testing',
        text: 'A two-process regression test covers unequal sizes, tensor lists, and empty ranks.',
      },
      {
        label: 'Context',
        text: 'Partially addresses the CPU expert parallelism feature request (#57837).',
      },
    ],
    tags: ['Python', 'PyTorch Distributed', 'Gloo'],
  },
];
