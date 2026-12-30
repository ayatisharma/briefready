# BriefReady backend: setup guide

## What you received

```
briefready/
├── api/                 the backend "routes" (web addresses the frontend calls)
│   ├── extract.js       new: POST /api/extract
│   ├── reply.js         new: POST /api/reply
│   └── health.js        new: GET /api/health (setup check)
├── server/              new: helper code used by api/
│   ├── http.js          input checks, masking, error replies
│   ├── gemini.js        calls the AI
│   ├── prompts.js       instructions for the AI
│   ├── clean.js         tidies and checks the AI's answer
│   └── devApi.js        lets `npm run dev` run the backend on your computer
├── scripts/smoke.js     new: one-command live test
├── tests/api.test.js    new: tests with a fake AI
├── .env.example         new: template for your secret settings
├── .gitignore           new: files git should never upload
├── vite.config.js       CHANGED: adds the local backend
├── package.json         CHANGED: adds `npm run smoke` and the Node version
└── README.md            CHANGED: adds a Backend section
```

No screen or `src/` file changed. There is no database, because the app does not save anything.
No new packages are needed: `zod` was already installed.

| Route | You send | You get | Purpose |
|---|---|---|---|
| POST /api/extract | `{ text }` | `{ items, conflicts }` | Find quoted points and conflicts |
| POST /api/reply | `{ original, reply, items }` | `{ changes }` | Suggest updates from the client's answer |
| GET /api/health | nothing | `{ ok, keyConfigured }` | Check the setup |

## Step 1. Install the tools (once)
1. Install Node.js LTS (version 22.12 or newer) from https://nodejs.org
2. Install VS Code from https://code.visualstudio.com
3. Open a terminal and type `node -v`. You should see a version number.

## Step 2. Get the project and add the files
1. On https://github.com/ayatisharma/briefready click **Code → Download ZIP**, then unzip it.
2. Unzip `briefready-backend.zip`.
3. Copy everything inside it into the project folder (the one that has `package.json`).
   Choose **Replace** when asked. If `package.json`, `vite.config.js` or `README.md` changed on GitHub
   after 30 December 2026, merge those by hand instead.
4. In VS Code: **File → Open Folder** and pick the project folder.

On a Mac, files starting with a dot are hidden in Finder. Press Cmd + Shift + . to show them.

## Step 3. Install and test (no key needed)
In VS Code choose **Terminal → New Terminal**, then run one line at a time:

```
npm install
npm test
```

Expected: **15 passed**. If Windows says "running scripts is disabled", open the arrow next to the
terminal's + button, pick **Command Prompt** and try again.

## Step 4. Get a Gemini key
1. Go to https://aistudio.google.com/apikey and sign in.
2. Click **Create API key** and copy it.
3. Treat it like a password. Do not send it in chat or put it in any file except `.env.local`.

## Step 5. Add your settings
1. In VS Code, right-click `.env.example` → Copy, then Paste, and rename the copy to `.env.local`.
2. Open `.env.local` and replace `paste_your_key_here` with your key. No quotes, no spaces.
3. Keep `VITE_USE_MOCK=false`. Save.

## Step 6. Run it
```
npm run dev
```
Leave this running. Open http://localhost:5173 and check:
- "Demo mode" is **not** shown at the top.
- http://localhost:5173/api/health shows `"keyConfigured":true`.
- Click **Bakery website**, tick the box, click **Check this message**.

Then open a second terminal (the + button) and run:
```
npm run smoke
```
It should end with `OK`. The AI's wording will differ between runs. Check that it finds the
one-page / gallery conflict.

After changing `.env.local`, stop the server (Ctrl + C) and run `npm run dev` again.

## Step 7. Put it on GitHub
On the repository page choose **Add file → Upload files**, drag in these, then **Commit changes**:
`api`, `server`, `scripts`, `tests`, `.env.example`, `.gitignore`, `vite.config.js`, `package.json`,
`README.md`, `BACKEND_SETUP.md`

**Never upload `.env.local` or `node_modules`.** The web upload does not protect you from this.
If your key is ever uploaded, delete the key in AI Studio and make a new one.

## Step 8. Deploy on Vercel
1. Go to https://vercel.com and sign in with GitHub. Open your existing project. If there is none,
   click **Add New → Project**, import `briefready`, and keep the Vite defaults.
2. Open **Settings → Environment Variables** and add:
   - `GEMINI_API_KEY` = your key
   - `VITE_USE_MOCK` = `false`
3. Open **Deployments**, then the latest one's menu → **Redeploy**. Settings only apply to new deployments.
4. Visit `https://YOUR-SITE.vercel.app/api/health`, then run:
   ```
   npm run smoke -- https://YOUR-SITE.vercel.app
   ```
5. Recommended: in the project's **Firewall** tab, add a rate-limit rule for paths starting with `/api/`
   (for example 10 requests per minute per IP), so strangers cannot use up your quota.

## If something goes wrong
The error details appear in the terminal running `npm run dev`, or in Vercel under **Logs**.

| What you see | What to do |
|---|---|
| "Demo mode" still shows | Set `VITE_USE_MOCK=false`, then restart or redeploy |
| `keyConfigured: false` | Check the name `GEMINI_API_KEY`, then restart or redeploy |
| Error 400 or 403 from the AI service (shown as 502) | The key is wrong or not allowed. Make a new one |
| Error 404 from the AI service | The model name is wrong or unavailable. Check `GEMINI_MODEL` |
| 429 | Free quota used up. Wait and try later |
| 504 | The AI was slow. Try again |
| "Rules-only mode" | The app's safe fallback. Read the log to see the cause |

## Privacy
Text goes to Google's Gemini API. On the free tier Google may use it and reviewers may read it.
Only emails and phone numbers are hidden, so use made-up messages.
