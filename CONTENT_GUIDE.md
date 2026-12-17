# Content Guide

All site content is plain TypeScript data in `src/data/`. Each file feeds both the homepage section and the matching building in the voxel world, so edit content in one place only.

| Content | File | Used by |
|---|---|---|
| Projects and case studies | `projects.ts` | Featured and Selected Projects sections, `/projects`, `/projects/[slug]` |
| Experience | `experience.ts` | Experience section, `/experience`, Experience building |
| Open source contributions | `openSource.ts` | Open Source section |
| Coursework | `classes.ts` | Education section, Classes building |
| Skills | `skills.ts` | Skills section, Skills building |
| Voxel building panels | `panelData.ts` | Panels opened from the hero |

## Projects

Each entry in `projects.ts` is a `Project` (see `src/lib/types.ts`). `priority` sets the homepage order: the lowest is the featured product, the next is the lead research project, and the rest are compact rows. Useful optional fields:

- `pillars`: titled engineering points under the featured screenshot
- `highlights`: bullets, shown for the lead research project
- `comparison`: small results table beside the lead research project
- `shortTitle`: used in compact rows
- `demo` ("Try Interactive Demo"), `video` ("Watch Walkthrough"), `website`, `github`
- `screenshot` (tall, used on phones) and `caseStudyScreenshot` (wide, used on larger screens)
- `problem`, `approach`, `results`, `content` (Markdown) for the case study page

The project building panels in `panelData.ts` are written by hand, so update them when a project summary changes.

## Experience

Use the `Mon YYYY – Mon YYYY` date format. `type` is `independent`, `full-time`, `internship`, `research`, or `freelance`. Independent and full-time roles are shown larger, and `independent` is labelled as an independent project. Wrap a few key words in `**double asterisks**` to emphasize them. A role with one highlight is shown as a sentence instead of a list.

## Open source

Set `status` to the PR's current state (`Open` or `Merged`), and update it when that changes. `details` are the labelled facts beside the description.

## Coursework and skills

Edit the course tracks in `classes.ts` and the skill groups in `skills.ts`. The voxel buildings pick up the changes automatically.

## Assets

- `public/images/voxel-world.jpg`: still of the voxel campus, used as the WebGL fallback
- `public/og-image.png`: 1200x630 social preview image
- `public/icon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`: site icons

## Retired URLs

`/about/`, `/classes/`, `/blog/books/` and `/blog/learning/` are small pages that forward old links (`src/components/LegacyRedirect.tsx`), because GitHub Pages has no server-side redirects. `/blog/` explains that the blog was retired, and `public/rss.xml` keeps the old feed URL valid with a single retirement notice. Keep these files when restructuring the site.

## Page metadata

Each page sets its canonical URL and sharing tags with `pageMetadata()` from `src/lib/site.ts`. Add new public pages to `src/app/sitemap.ts`.
