# justinsortland.github.io

Personal portfolio of Justin Sortland, a software engineer building AI applications and the infrastructure behind them.

Live site: https://justinsortland.github.io

## Stack

- Next.js 14 (App Router, static export), TypeScript, Tailwind CSS
- React Three Fiber / three.js for the interactive voxel campus in the hero, with a static fallback when WebGL is unavailable
- Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static export to ./out
```

## Content

Site content lives in `src/data/`. See [CONTENT_GUIDE.md](./CONTENT_GUIDE.md) for which file controls each section.

## License

MIT License.

## Credits

Design inspired by [kevindw.dev](https://www.kevindw.dev/).
