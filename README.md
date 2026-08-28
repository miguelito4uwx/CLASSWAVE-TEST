# ClassWave

Classroom playlists, screened and simple. Students request songs, ClassWave
screens them, teachers get the final say.

No build step — this is a plain static site. Open it with a static file
server (VS Code's "Live Server" extension, or `npx serve .`) and it runs
as-is, both locally and on GitHub Pages.

## 1. Deploying to GitHub Pages (do this first)

1. Push this whole folder's contents to the **root** of your repo (not
   nested inside a subfolder — GitHub Pages needs `index.html` at the path
   your Pages settings point to).
2. Repo → **Settings → Pages** → set the source branch/folder to whatever
   you actually push to.
3. `.nojekyll` is already included — keep it, it stops GitHub's Jekyll
   processor from interfering with the plain JS/JSX files.
4. Confirm every file made it in: browse `src/main.jsx` on github.com
   directly. If that 404s, the app will fail to start with exactly that
   error — the fix is committing/pushing the missing file(s), not code.
5. GitHub is case-sensitive; your computer usually isn't. Double check
   filenames match exactly (`main.jsx`, not `Main.jsx`).

## 2. Supabase setup (required for sign-in, classes, requests, everything)

Until this step is done, the site loads but shows "Setup needed" wherever
it needs data — that's expected, not a bug.

1. Create a free project at [supabase.com](https://supabase.com).
2. Project → SQL Editor → New query → paste and run `supabase/schema.sql`.
3. New query again → paste and run `supabase/policies.sql`.
4. Project → Settings → API → copy the **Project URL** and **anon public**
   key.
5. Copy `config.example.js` to `config.js`, paste those two values in.
6. **Commit and push `config.js`.** It is *not* gitignored on purpose — the
   anon key is safe to publish (see the comments in `config.example.js` for
   why). If you skip committing it, GitHub Pages never gets it and nothing
   Supabase-backed will work.

## 3. Moderation function (scores/approves/blocks requests)

`supabase/functions/moderate-track/index.ts` is a real, working function —
not just a scaffold. It classifies a track using the provider's own
explicit-content flag plus a keyword screen over the title/artist/album
(it does **not** fetch or read lyrics — see the comments in that file for
why). Deploy it with the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase login
supabase link --project-ref your-project-ref
supabase functions deploy moderate-track
```

No secrets are required for the version included here. If you later swap in
a paid content-analysis provider, add its key with
`supabase secrets set PROVIDER_API_KEY=...` and read it via
`Deno.env.get('PROVIDER_API_KEY')` inside the function — never in browser
code.

## 4. Owner account (platform admin)

There's a third role, `owner`, on top of `student`/`teacher`. It's granted
by hand in the SQL editor — **never** through the sign-up form — so the app
itself can never be used to create a new owner:

```sql
update profiles set role = 'owner' where email = 'you@yourschool.edu';
```

Sign in normally afterward and an **Admin** link appears in the nav. From
there an owner can see every account and class, and change any user between
`student`/`teacher` (promoting/demoting to `owner` is intentionally SQL-only,
for the same reason).

**What the owner role can't do:** actually sign in *as* another person's
account. That would require Supabase's service-role secret key, which must
never exist in browser code — shipping it on a public GitHub Pages site
would let anyone open dev tools and take over every account. If you need
real session-swapping later, it's possible via a server-side Edge Function
using `admin.generateLink()` with the service role key kept in Supabase
secrets, similar in spirit to the moderation function above — ask if you
want this scaffolded.

## 5. Music search

Apple Music/iTunes search works out of the box, no configuration needed.
Spotify search needs your own small server-side proxy (Spotify's token
exchange requires a client secret, which can't live in browser code) — set
`MUSIC_PROXY_URL` in `config.js` once you've deployed one. See
`src/services/music.js` for the expected request/response shape.

## 6. Lyrics

ClassWave links out to Genius/Musixmatch for lyrics instead of displaying
lyric text directly — full song lyrics are copyrighted, and there's no way
to redistribute them at scale without a license. See `src/utils/lyrics.js`.

## Project structure

```
index.html         entry point, import map, config/Babel loading
loader.js           runtime JSX loader (no build step)
config.js           your Supabase URL/key (commit this, see step 2)
src/
  pages/            one file per route
  components/       shared UI
  services/         Supabase queries, one file per resource
  hooks/            auth + theme context
  utils/            validators, constants, profanity filter, lyrics links
supabase/
  schema.sql        tables + triggers + is_owner() helper
  policies.sql      row level security
  functions/        Edge Functions (moderate-track)
```
