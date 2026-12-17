import type { Project } from '@/lib/types';

export const projects: Project[] = [
  // ─── Flagship ────────────────────────────────────────────────────────────────
  {
    slug: 'counterparty',
    title: 'Counterparty',
    description:
      'An AI application that reviews residential permit documents and tracks issues across revisions. Independently built and deployed.',
    type: 'engineering',
    featured: true,
    priority: 1,
    voxelZone: 'counterparty-tower',
    technologies: [
      'Next.js',
      'TypeScript',
      'PostgreSQL',
      'Anthropic Claude',
      'Vercel',
      'Railway',
      'Supabase',
      'Prisma',
      'Tailwind CSS',
      'Vitest',
      'Playwright',
    ],
    tags: ['Applied AI', 'Backend Systems', 'Full-Stack', 'Document Review'],
    pillars: [
      {
        title: 'Findings with evidence',
        body: 'Flags missing documents and conflicting details, and quotes the uploaded file behind each finding where it can.',
      },
      {
        title: 'Reliable background reviews',
        body: 'A PostgreSQL job queue handles retries and crash recovery, so slow model calls never block the app.',
      },
      {
        title: 'Rules before the model',
        body: 'Required documents and jurisdiction rules are resolved in code before Claude reviews the evidence.',
      },
    ],
    github: 'https://github.com/justinsortland/counterparty',
    website: 'https://counterparty.build',
    demo: 'https://counterparty.build/demo',
    video: 'https://www.youtube.com/watch?v=hC9Pf9LV-sg',
    screenshot: {
      src: '/images/counterparty-maple-street-compare.webp',
      alt: 'Counterparty revision comparison for the Maple Street Backyard ADU sample: the verdict moves from Likely Reject to Conditional, with two issues resolved, two still open, and one new',
      width: 1200,
      height: 1520,
      caption: 'Revision comparison in the interactive demo (fictional project)',
    },
    caseStudyScreenshot: {
      src: '/images/counterparty-maple-street-compare-wide.webp',
      alt: 'Counterparty revision comparison for the Maple Street Backyard ADU sample, showing a rear setback issue with quoted site plan evidence marked as no longer reported in revision 2',
      width: 1920,
      height: 1216,
      caption: 'Revision comparison in the interactive demo (fictional project)',
    },
    date: '2026-01-01',
    dateDisplay: '2026',
    problem:
      "Homeowners and small contractors often can't tell what a plan checker will look for, so missing documents and conflicting details surface only after they submit. Each round of corrections is then hard to track against the last.",
    approach:
      'Counterparty checks labeled documents against a set list, applies sourced rules in code, and asks Claude to review the evidence. Every review is saved as its own revision, so users can see what was resolved, what is still open, and what is new.',
    results:
      'A deployed application with a public interactive demo. On an internal historical benchmark, prompt changes raised verdict accuracy from 56.7% to 76.7%. That measures agreement with my own reviewed labels, not production accuracy.',
    content: `## What it does

Counterparty is an AI permit document review application for residential construction. I designed, built, and deployed it independently. A user describes a project, attaches labeled documents, and requests a review. Claude returns a verdict, issues ranked by severity, a list of missing documents, and suggested next steps.

Findings can quote the uploaded PDF or DOCX files, with text recognition as a fallback for scanned PDFs. After a revision, the comparison view shows which issues were resolved, which are still open, and which are new.

The [interactive demo](https://counterparty.build/demo) needs no account. It is read-only and uses fictional projects with hand-written reviews, so it shows how the product works rather than live model output. The [recorded walkthrough](https://www.youtube.com/watch?v=hC9Pf9LV-sg) is a short video tour.

## Architecture

\`\`\`
Next.js app (Vercel)
  │  request a review
  ▼
Postgres job queue (Supabase)
  │  claim one job
  ▼
Review worker (Railway)
  1. Load project and files
  2. Select the sourced rules
  3. Check required documents
  4. Ask Claude to review
  5. Validate the response
  6. Save the review
\`\`\`

The web app and the worker run separately and share one Postgres database. There is no message broker and there are no microservices.

## Key engineering decisions

### Reviews run in the background

Model calls are slow and sometimes fail, so they don't belong inside a web request. Requesting a review adds a job to a Postgres table and returns immediately. Repeated clicks reuse the active job. Failed attempts are retried with increasing delays, up to three attempts, and then set aside where they can be investigated. If a worker dies mid-review, its job is recovered after 45 minutes.

Using Postgres instead of adding Redis means one less service to run, and a review and its job status are saved in the same transaction. The cost is polling, and today a single worker handles one review at a time.

### A late worker can't overwrite a newer result

Workers claim jobs atomically, and each save checks that the worker still owns the job. If a save conflicts with another write, only the save is retried, not the model call.

The guarantee is at most one saved review per job, not exactly one model call. If the worker crashes after Claude answers but before the save completes, the call is repeated and paid for again. Storing the raw answer first would close that gap.

### Facts are settled in code, judgment goes to the model

Which documents a project needs, and which rules apply to it, are questions with checkable answers. Required documents come from nine review profiles. Addresses go through the US Census geocoder and are matched to a small, human-reviewed list of permitting authorities. If the authority or coastal zone status can't be confirmed, it stays unknown instead of becoming a guess.

Claude then reviews the project against that evidence. The tradeoff is slow coverage growth, because every rule is sourced and reviewed by hand. In return, rule selection can be unit tested.

### Findings show where they came from

Document excerpts, missing documents, and sourced rules are displayed separately from code references the model suggests, which are labeled as unverified. Each review also keeps a copy of the project details it was based on, so later edits don't change past results.

### Account deletion finishes across three systems

Deleting an account has to clear authentication, database records, and stored files, and any of those can fail partway. Each step is safe to repeat, the worker retries until all are done, and a final sweep catches late uploads. I verified the full flow in production with a disposable account and an uploaded PDF.

## Evaluation

I built a test harness that runs the review pipeline against the real model on 12 synthetic cases. I reviewed the expected verdicts by hand, and each prompt version ran five times per case.

| Prompt version | Verdict accuracy |
|---|---|
| v5 (baseline) | 56.7% (34 of 60) |
| v6 | 75.0% (45 of 60) |
| v7 | 75.0% (45 of 60) |
| v8 | 76.7% (46 of 60) |

Most of the gain came from one fix: the prompt had been treating missing documents as grounds for the harshest verdict. The first v8 run looked like a regression until I found that longer responses were being cut off. I raised the limit and reran it, and the table shows the clean run.

These numbers need context:

- This is an internal historical benchmark, not measured production accuracy. The labels reflect my own review, not a professional plan checker's, and the 60 runs are repeats of 12 cases.
- The 76.7% result belongs to the v8 prompt. Production uses a different, later prompt that has no recorded score on this benchmark.
- The remaining errors were concentrated in three cases with complete documents, where the model still flagged too much.
- Real-model evaluations are run manually. Continuous integration runs only a mocked check of the harness.

## Limitations

- Sourced rules cover two California ADU rules and one Los Angeles County ADU rule. Other reviews rely on the document list and AI analysis, so local requirements need to be confirmed separately.
- Local authority lookup covers two areas of unincorporated Los Angeles County.
- Each workspace supports one user.
- Counterparty gives preliminary guidance. It isn't connected to a permitting authority, and a favorable result doesn't mean a permit will be approved.

Next, I plan to add broader jurisdiction coverage, image understanding, and shared workspaces. The [technical writeup](https://github.com/justinsortland/counterparty/blob/main/docs/TECHNICAL_WRITEUP.md) covers the implementation in more depth.
`,
  },

  // ─── Second Project ───────────────────────────────────────────────────────────
  {
    slug: 'spactivity',
    title: 'SPACtivity: Northwestern Gym Discovery and Traffic Visualization',
    shortTitle: 'SPACtivity',
    description:
      'A Flutter app prototype that helps Northwestern students compare gym traffic, facilities, and equipment.',
    type: 'engineering',
    featured: true,
    priority: 3,
    voxelZone: 'spactivity-gym',
    technologies: [
      'Flutter',
      'Dart',
      'Provider',
      'FL Chart',
      'Google Maps',
      'Apple Maps',
    ],
    tags: ['Mobile', 'Flutter', 'Data Visualization', 'Prototype'],
    highlights: [
      'Combined gym and facility discovery, equipment browsing, favorites, and Google Maps and Apple Maps directions in one Flutter app',
      'Traffic charts used live gym data where available and estimated fallback values where historical coverage was sparse',
    ],
    github: 'https://github.com/justinsortland/spactivity',
    date: '2023-06-01',
    dateDisplay: '2023',
    problem:
      'Northwestern students often choose between multiple gyms without a clean view of current conditions or facility details. A student might care about whether a gym is crowded, whether it has the right equipment, whether it is open, or how far away it is.',
    approach:
      'Built a Flutter app with structured pages for gyms, facilities, equipment, favorites, settings, and search. Traffic visualization used live gym data where available and estimated fallback values when coverage was sparse. Provider managed favorites and dark mode.',
    results:
      'A working mobile prototype connecting a real campus use case to a structured Flutter application, covering gym discovery, traffic visualization, equipment browsing, maps, favorites, and dark mode.',
    content: `## Overview

SPACtivity was a mobile app prototype I built for Northwestern students who wanted a faster way to decide which gym to use. The app combined gym discovery, facility details, equipment information, maps, favorites, dark mode, and traffic visualization in one Flutter interface.

The project was designed around a real student problem: Northwestern has multiple recreation facilities, but deciding where to go can depend on crowding, equipment availability, location, and hours. SPACtivity turned that information into a mobile-first experience that made gym choice easier.

## Problem

Northwestern students often choose between multiple gyms without a clean view of current conditions or facility details. A student might care about whether a gym is crowded, whether it has the right equipment, whether it is open, or how far away it is.

I wanted to build an app that treated gym choice as a product problem rather than a static information page. The goal was to make recreation data easier to browse, compare, and act on from a phone.

## Approach

I built SPACtivity as a Flutter app with structured pages for gyms, facilities, equipment, favorites, settings, and search. The app focused on practical flows: finding a gym, checking traffic, viewing hours, seeing available equipment, opening map directions, and saving commonly used locations.

The traffic visualization used live gym traffic data where available, supplemented by estimated fallback values when historical coverage was sparse. This kept the interface useful even when the available data was incomplete.

## Implementation

The app was organized around reusable screens and model objects. Provider managed app state through four \`ChangeNotifier\` classes for gym favorites, equipment favorites, facility favorites, and dark mode. Gym hours and facility information came from Northwestern RecWell's published schedules, encoded in Dart data files, and the app switched to special schedules (finals week, breaks, intersessions) automatically. Google Maps and Apple Maps deep links opened directions to each gym and facility. FL Chart was used for traffic visualizations.

Gym detail pages included traffic views, hours, descriptions, equipment, amenities, and map actions. Facility and equipment pages let users browse recreation options beyond a single gym list. Favorites and dark mode made the app feel more like a usable student product than a static class demo.

**Stack**

\`Flutter\` \`Dart\` \`Provider\` \`FL Chart\` \`Google Maps\` \`Apple Maps\`

## Data Note

SPACtivity used live Northwestern gym traffic data where available and estimated fallback values where historical coverage was incomplete. The fallback values were meant to support a more complete visualization experience, not to claim a validated forecasting model.

This distinction matters because the project was built in 2023, when available historical coverage was limited. The app should be understood as a mobile product prototype with practical traffic visualization, not as a production-grade prediction system.

## Limitations

SPACtivity was a student project and prototype, not a production app. It was not released on the App Store and had no production user base. The traffic estimation logic was useful for filling gaps, but it was not a validated forecasting model. Some dependencies or setup steps may need updating because the project has been archived.

## What I Learned

SPACtivity taught me how much engineering work sits behind a simple product question. "Which gym should I go to?" required data modeling, state management, UI organization, map behavior, time and hours handling, and clear visual presentation.

It also taught me to be careful with incomplete real-world data. Live data is useful, but products often need fallback behavior when coverage is sparse. The challenge is making the interface helpful without overstating what the data can prove.

## Next Steps

If I revisited SPACtivity, I would replace the estimated fallback values with a more systematic data collection approach, ideally a live occupancy feed or a structured survey method that produces reproducible numbers. I would also normalize the equipment data model so gyms reference a shared equipment list, move from manual \`Navigator\` calls to \`go_router\` for typed navigation, and add widget tests for the hours logic and chart data generation.
`,
  },

  // ─── ML Research ─────────────────────────────────────────────────────────────
  {
    slug: 'sam-visionmamba',
    title: 'Evaluating Sharpness-Aware Minimization on VisionMamba',
    description:
      'A training comparison of SAM-wrapped AdamW against a standard AdamW baseline on VisionMamba-tiny across MNIST, CIFAR-10, and CIFAR-100.',
    type: 'research',
    featured: true,
    priority: 2,
    voxelZone: 'ml-lab',
    technologies: [
      'Python',
      'PyTorch',
      'CUDA',
      'VisionMamba',
      'Mamba',
      'CIFAR-100',
      'HuggingFace',
    ],
    tags: ['ML Research', 'Optimization', 'State Space Models', 'Vision'],
    highlights: [
      'CIFAR-100 top-1 accuracy improved from 71.36% to 75.13% with SAM',
      'Modified the VisionMamba training pipeline to support SAM\'s two-step optimizer update',
    ],
    comparison: {
      caption: 'Top-1 accuracy, one run per configuration',
      columns: ['Dataset', 'AdamW', 'SAM', 'Change'],
      rows: [
        ['CIFAR-100', '71.36%', '75.13%', '+3.77 pp'],
        ['CIFAR-10', '97.37%', '97.05%', '-0.32 pp'],
      ],
    },
    github: undefined,
    paper: undefined,
    date: '2024-10-01',
    dateDisplay: 'Oct 2024 – Jun 2025',
    problem:
      'VisionMamba applies state-space modeling to image classification. SAM is an optimizer designed to favor flatter loss regions and has shown generalization improvements for Vision Transformers, but it was not clear whether those gains would carry over to an SSM-based architecture or whether they would depend on task difficulty.',
    approach:
      'Trained VisionMamba-tiny with two optimizer setups, AdamW baseline and SAM wrapped around AdamW, holding all other hyperparameters fixed. Tracked top-1 accuracy, top-5 accuracy, training loss, and testing loss across six runs on MNIST, CIFAR-10, and CIFAR-100.',
    results:
      'SAM had the clearest benefit on CIFAR-100, improving top-1 accuracy from 71.36% to 75.13% (+3.77 pp). On CIFAR-10, accuracy decreased slightly. Training loss stayed slightly higher with SAM while test loss was lower on CIFAR-100, suggesting that SAM improved held-out performance despite maintaining slightly higher training loss.',
    content: `## Implementation

I made three targeted changes to the VisionMamba codebase.

**\`sam.py\`** implements the SAM optimizer class. SAM requires two forward-backward passes per parameter update. The first pass computes the gradient, then SAM perturbs the weights toward a sharper region of the loss surface. The second pass computes the gradient at the perturbed weights, which is used for the actual update.

**\`main.py\`** was modified to accept a flag that switches the optimizer from standard AdamW to SAM-wrapped AdamW.

**\`engine.py\`** was updated to handle SAM's two-step update pattern. The standard single \`optimizer.step()\` call was replaced with a \`first_step\` and \`second_step\` sequence that runs the perturbation, second gradient computation, weight restoration, and final update in the correct order.

Datasets were prepared in the ImageNet-style directory format expected by the training script, with separate \`train/\` and \`val/\` directories per class.

## Experiment Design

Each model trained for 30 epochs on a single GPU using the VisionMamba-tiny architecture.

| Setting | Value |
|---|---|
| Architecture | VisionMamba-tiny |
| Epochs | 30 |
| Batch size | 128 |
| Learning rate | 5e-6 |
| Weight decay | near zero |
| Stochastic depth | disabled |
| Mixed precision | disabled |

Training without SAM took roughly 14 to 16 minutes per epoch, or about 7 hours per model. Training with SAM took roughly 25 to 30 minutes per epoch, or about 14 hours per model. The extra cost comes from running a second forward-backward pass on every step.

## Results

SAM had the clearest benefit on CIFAR-100.

| Dataset | AdamW Top-1 | SAM Top-1 | Change |
|---|---|---|---|
| CIFAR-10 | 97.37% | 97.05% | -0.32 pp |
| CIFAR-100 | 71.36% | 75.13% | +3.77 pp |

An additional logged row is excluded because the source table labels the dataset as "MAMBA," while the experiment setup describes MNIST, CIFAR-10, and CIFAR-100. I would verify the original logs before citing that result.

On CIFAR-100, training loss stayed slightly higher with SAM while test loss was lower, suggesting that SAM improved held-out performance despite maintaining slightly higher training loss. On CIFAR-10, SAM did not help and accuracy dropped slightly.

## What I Learned

The main takeaway is that optimizer choice should be evaluated against task difficulty. SAM roughly doubled the training time. It improved CIFAR-100 accuracy, but on CIFAR-10 accuracy dropped slightly, so the extra cost was not justified there. The MNIST result is unverified, so I don't draw a conclusion from it.

Integrating SAM into an existing training loop requires care. The two-step update is not a drop-in replacement for a single \`optimizer.step()\` call. The perturbation, second gradient computation, weight restore, and final update each need to happen in the right sequence, and gradient zeroing has to be handled correctly between steps.

## Limitations

This was a course research project. Each configuration used a single run, so there is no variance estimate across seeds. Thirty epochs is a short schedule for CIFAR-100. The baseline hyperparameters were fixed rather than separately tuned, so a stronger AdamW configuration could narrow the CIFAR-100 gap. The MNIST result is currently unverified due to a labeling inconsistency in the source data.

## Next Steps

- Rerun with multiple seeds to get variance estimates
- Tune the SAM perturbation radius instead of using the default
- Train for longer on CIFAR-100 to see if the gap persists
- Test on Tiny ImageNet to check whether the pattern holds at higher complexity
- Compare against ASAM or other SAM variants

`,
  },

  // ─── Supporting ──────────────────────────────────────────────────────────────
  {
    slug: 'social-me',
    title: 'Social Me',
    description:
      'A Chrome extension prototype that compares Reddit gaming profiles using LLM-generated summaries. I built the extension frontend on a three-person class team.',
    type: 'engineering',
    featured: false,
    priority: 4,
    voxelZone: 'ml-lab',
    technologies: [
      'JavaScript',
      'Chrome Extension API',
      'Flask',
      'Python',
      'GPT-4o',
      'PRAW',
      'HTML',
      'CSS',
    ],
    tags: ['Applied AI', 'Browser Extension', 'Social Computing', 'Prototype'],
    highlights: [
      'Built the Chrome extension frontend for a three-person class project, with a page-aware popup for Reddit profiles and subreddits',
      'The Flask backend scraped post history with PRAW and used GPT-4o to extract interest profiles and qualitative matches',
    ],
    github: 'https://github.com/sarahfazio/CS338',
    date: '2024-10-01',
    dateDisplay: 'Oct 2024 – Dec 2024',
    content: `## Overview

Social Me was a class team project (3 people) that paired a Chrome extension with a local Flask backend to analyze Reddit gaming profiles. The extension let users trigger profile analysis directly from Reddit pages. The backend used PRAW to scrape post history, sent that data to GPT-4o to extract structured interest summaries, and compared profiles to surface qualitatively similar users.

My contribution was the Chrome extension frontend: the popup UI, page-aware button behavior, response formatting, and communication with the Flask backend.

## What It Does

The extension detects whether the active tab is a Reddit user profile or a subreddit page and updates the UI accordingly. On a user profile, it triggers a fetch to the local backend that scrapes the user's recent posts, sends the data to GPT-4o, and returns a structured JSON profile covering gaming interests, genres, and non-gaming interests. On a subreddit, it runs the same flow across multiple users and asks GPT-4o to identify the five most similar to a reference profile.

The similarity comparison is qualitative: Reddit post data is sent to GPT-4o as context, and the model returns ranked matches based on its judgment. There is no formal similarity metric, cosine distance, or embedding computation.

## Stack

\`Chrome Extension API\` \`JavaScript\` \`HTML\` \`CSS\` \`Flask\` \`Python\` \`PRAW\` \`GPT-4o\`

## Status

Archived class prototype. The backend runs locally on port 5000 and was not deployed. The repo is public under the original team owner's account.
`,
  },
];
