# Sysmis

Interactive, beginner-friendly System Design practice inspired by LeetCode and TensorTonic — with zero required API keys to run locally or deploy.

## Features

- **Playable 6-Level Starter (`/`)** — Fill-in-the-blank and fix-the-bottleneck mini-puzzles teaching load balancing, caching, queues, replication, rate limiting, and locking.
- **5-Slide Visual Story (`/what-is-system-design`)** — Plain-English introduction to system design with a collapsible component dictionary.
- **60 System Design Problems (`/problems/[slug]`)** — `15 Easy · 35 Medium · 10 Hard` across 6 curated tracks, with split-pane workspace, drag-and-drop React Flow canvas, animated bottleneck walkthroughs, and scratchpad.
- **Zero-Config Deterministic Grading Engine** — Evaluates topology, BFS reachability from Client, orphaned nodes, anti-patterns (e.g., direct Client → DB links), component tags/notes, and scratchpad keywords instantly with no LLM key required. Optional hybrid AI critique activates automatically when `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` is configured.
- **Local Progress & Notes (`/profile`, `/discussions`)** — Daily streaks, 52-week heatmap, submission history with one-click canvas restore, and personal study notes stored in `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run dev` — Start local Next.js dev server
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run grading engine and streak/heatmap unit tests
- `npm run build` — Build production bundle
- `npm run start` — Serve production build

## Environment Variables (All Optional)

See `.env.example`:

- `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` — Enable optional Hybrid AI + Rules feedback in `/api/evaluate`.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — Enable distributed rate limiting across serverless instances (falls back automatically to in-memory sliding-window limiting).
- `NEXT_PUBLIC_SITE_URL` — Canonical site origin used by `robots.txt`, `sitemap.xml`, and Open Graph metadata.

## Deployment (Vercel)

1. Push the repository to GitHub (GitHub Actions CI runs `typecheck`, `test`, and `build` automatically).
2. Import the repo in [Vercel](https://vercel.com) (framework preset: Next.js).
3. Optionally set `NEXT_PUBLIC_SITE_URL` (and Upstash / LLM keys if desired) in Vercel Environment Variables.
4. Deploy — Sysmis works 100% out of the box with zero API keys.
