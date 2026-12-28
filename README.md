# TA Prep

Technical assessment preparation: articles, tests and sandbox tasks on 13 topics, in Russian and English, with
light and dark themes. Progress, test history, code drafts and "to review" reminders are stored in the browser
(`localStorage`); the Progress page exports and imports them as JSON.

```bash
export PATH=$HOME/.nvm/versions/node/v24.13.1/bin:$PATH   # Node 24
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests + content validation (every task's solution is run against its tests)
npm run build      # typecheck + production bundle in dist/
```

Each push to `master` runs the tests and publishes the build to https://sergeiwal.github.io/TAPrep/
(`.github/workflows/deploy.yml`).

Stack: React 19, Redux Toolkit, redux-observable (RxJS epics), React Router (hash routing), CSS Modules, CodeMirror,
Vite, Vitest.

- Tests exist for every article, section, topic and for all topics at once; a test collects the questions declared at
  its level and below. "Weak and new questions first" puts questions answered wrong last time and new ones first.
- A wrong answer or a failed task adds a reminder for the article (or section/topic) that owns it. The reminder goes
  away once those questions are answered right or those tasks pass; "Review mistakes" runs a test of all of them.
- Tasks run in a Web Worker with a Jest-like `expect`, stopped after 10 s.

Adding content: [AGENTS.md](AGENTS.md).
