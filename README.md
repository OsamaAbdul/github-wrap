# GitHub Wrapped

Your GitHub year, wrapped into a story — an interactive, shareable, Spotify-Wrapped-style
experience built entirely from **real GitHub data**.

Connect your GitHub account and explore your commits, pull requests, issues, code reviews,
repositories, languages and streaks through ten animated story slides, then dig into the
full statistics dashboard and export a social card.

---

## Quick start

```bash
# 1. Install
npm install

# 2. Configure GitHub OAuth (see below)
cp .env.example .env.local

# 3. Run
npm run dev        # development
npm run build      # production build
npm start          # serve the production build
```

Open <http://localhost:3000>. With no OAuth credentials configured, the landing page shows a
step-by-step setup checklist instead of the sign-in button.

## Configuring GitHub OAuth

1. On GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
2. Copy the **Client ID** and generate a **Client secret**.
3. Fill them into `.env.local`:

```bash
AUTH_GITHUB_ID=...          # OAuth App client ID
AUTH_GITHUB_SECRET=...      # OAuth App client secret
AUTH_SECRET=...             # any long random string (openssl rand -base64 32)
AUTH_URL=http://localhost:3000
AUTH_TRUST_HOST=true
GITHUB_SCOPES="read:user user:email"
```

> **Scopes.** The app requests read-only access by default. Add `repo` to `GITHUB_SCOPES`
> if you want activity from private repositories included.

## Deploy to Vercel

The app is zero-config for Vercel — no `vercel.json` required.

1. **Push to GitHub**, then import the repo at [vercel.com/new](https://vercel.com/new).
   The framework (Next.js) and build command (`npm run build`) are auto-detected.
2. **Add environment variables** in Vercel → Settings → Environment Variables
   (enable for Production, Preview and Development):

   | Variable | Value |
   | --- | --- |
   | `AUTH_GITHUB_ID` | your OAuth App client ID |
   | `AUTH_GITHUB_SECRET` | your OAuth App client secret (regenerate first — it was shared in plain text) |
   | `AUTH_SECRET` | `openssl rand -base64 32` |
   | `AUTH_URL` | `https://<your-project>.vercel.app` (or your custom domain) |
   | `AUTH_TRUST_HOST` | `true` |
   | `GITHUB_SCOPES` | `read:user user:email` (add `repo` for private activity) |

3. **Register the production callback** on your GitHub OAuth App
   (Settings → Developer settings → OAuth Apps → your app → Authorization callback URLs):

   ```
   https://<your-project>.vercel.app/api/auth/callback/github
   ```

4. **Deploy.** Sign-in will work on the deployed host as soon as the callback
   URI and `AUTH_URL` match it.

**Custom domain:** add `https://<your-domain>/api/auth/callback/github` as one more
redirect URI and set `AUTH_URL` to that origin.

**Preview deployments:** each preview has its own host, and GitHub matches redirect
URIs exactly. Either skip sign-in on previews (the app degrades gracefully to its
setup checklist), or register up to 10 preview callback URIs. Do **not** enable
*"Allow wildcard matching"* for `*.vercel.app` — that wildcard is shared with every
Vercel user and is unsafe for OAuth tokens.

**Runtime notes**
- Node.js ≥ 20.9 (pinned via `engines` in `package.json`; Vercel default is fine).
- No database: sessions live in encrypted HTTP-only cookies, and analytics are
  cached in server memory per instance (a 15-minute TTL with de-duplication).
- `src/proxy.ts` runs on the Node.js runtime (Next.js 16 "proxy" convention).
- GitHub avatars load through `next/image` (`avatars.githubusercontent.com` is
  allow-listed in `next.config.ts`).



## Scripts

| Command             | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Development server (Turbopack)           |
| `npm run build`     | Production build                         |
| `npm start`         | Serve the production build               |
| `npm run lint`      | ESLint                                   |
| `npm test`          | Unit tests (Vitest)                      |
| `npm run test:watch`| Vitest in watch mode                     |

---

## Architecture

**Design language** — strict black & white, following the FinChatte layout pattern: near-black
canvas with polished chrome-white accents, extrabold tracking-tight typography, rounded-full
"shine" CTAs with specular sweeps, glow-blob hero, rotated marquee ticker, pill-card "pillar"
sections with checklists and chapter footers, and an inverted white footer with a giant
lowercase wordmark. Every data-driven color (GitHub language colors included) is rendered as
its luminance-matched grey via `monoFromHex` / `monoShade`, so no hue ever appears.

```
src/
├── app/
│   ├── page.tsx                  Landing (static shell + streamed session islands)
│   ├── wrapped/                  Interactive story experience
│   ├── dashboard/                Full statistics dashboard
│   ├── share/[data]/             Public share links (stateless, payload in URL)
│   ├── api/auth/[...nextauth]/   Auth.js route handlers
│   └── actions/auth.ts           Server actions: sign in/out, refresh data
├── components/
│   ├── ui/                       shadcn-style primitives (Radix + Tailwind v4)
│   ├── landing/  wrapped/  dashboard/  shared/
├── lib/
│   ├── auth.ts                   Auth.js v5 config (JWT strategy, HTTP-only cookie)
│   ├── session.ts                Server-side session helpers (the security boundary)
│   ├── cache.ts                  In-memory TTL cache + in-flight de-duplication
│   ├── share.ts                  Stateless share-link encoding (base64url JSON)
│   ├── github/
│   │   ├── client.ts             REST + GraphQL client (pagination, retries, rate limits)
│   │   ├── queries.ts            GraphQL documents + response types
│   │   └── fetchers.ts           Data collection + graceful degradation
│   └── analytics/
│       ├── period.ts             Period model (calendar year / rolling 365 days)
│       ├── aggregate.ts          Pure aggregation functions
│       ├── personality.ts        Transparent, rule-based developer personality
│       └── types.ts              The `WrappedData` model (every metric is typed)
├── proxy.ts                      Early redirect for unauthenticated visits
└── types/next-auth.d.ts          Type augmentation (token never leaves the server)
```

### Data sources & honesty of metrics

Every statistic in the UI carries a **Direct** or **Derived** badge with its formula:

| Metric                                   | Source                                                                 | Type     |
| ---------------------------------------- | ---------------------------------------------------------------------- | -------- |
| Commits, total contributions, reviews    | GraphQL `contributionsCollection` (the contribution graph itself)       | Direct   |
| Repositories created                     | GraphQL `totalRepositoryContributions`                                  | Direct   |
| Heatmap, streaks, weekday/monthly trends | GraphQL `contributionCalendar` daily counts                             | Derived  |
| PRs created / merged / closed            | GraphQL `search { issueCount }` — exact totals, not the 1K result cap   | Direct   |
| Issues opened / closed                   | GraphQL `search { issueCount }`                                         | Direct   |
| Profile, followers, repos, stars         | GraphQL `viewer` + REST `/user`                                         | Direct   |
| Language mix                             | Language byte-shares × commit contributions, per repository             | Derived  |
| Developer personality                    | Transparent rule set over your own numbers (evidence shown)             | Derived  |

Unavailable data is rendered as `—`, never as `0`, and explained in notices.

### Security

- GitHub access tokens are exchanged server-side and stored only in an **encrypted,
  HTTP-only cookie** (Auth.js JWT strategy). They are never serialised to the client.
- `src/lib/session.ts` is the only place sessions are read; protected pages and the data
  layer both go through it.
- `src/proxy.ts` only optimises redirects — it is not the security boundary.
- No database: nothing is written to disk. Aggregates are cached in memory for 15 minutes.
- Share links carry only public headline numbers (see `src/lib/share.ts`).

### Performance

- Static shells + streamed dynamic content (Next.js 16 Cache Components) on every route.
- The whole analytics pipeline costs ~10 GitHub API calls per period, cached per user with
  in-flight de-duplication.
- Animated counters and chart libraries hydrate lazily; `prefers-reduced-motion` disables
  autoplay and motion effects.

## Testing

```bash
npm test
```

Unit tests cover the aggregation engine (streaks, bucketing, language weighting, merge
rates, empty periods), the period model (leap years, clamping, rolling windows), the
personality rules and the share-payload codec.

## Notes

- GitHub's contribution counts mirror the contribution graph: commits with unverified
  e-mails, commits to forks and GitHub-generated merge commits are excluded **by GitHub**.
- GitHub search totals can lag the contribution graph by a few minutes (search index).
- This project is not affiliated with or endorsed by GitHub, Inc.
