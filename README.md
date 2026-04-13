<!-- draft -->
# FlagDock

## What this project is

FlagDock is a small, focused dashboard to manage **feature flags** in a way that looks like day-to-day work for a frontend or product team. It is a portfolio project, but I tried to make it like a real internal tool, not a marketing landing.

This project simulates how frontend teams can **control product releases** without need to deploy new code for every small experiment. You can list flags, switch environment view, change rollout number (only as label in the UI), and apply **local override** in your browser so a developer can test behaviour fast.

## Problem

In real products, teams need to:
- see which flags are on or off, and in which **environment** (dev / staging / production);
- make quick decisions in release time (turn feature on, increase rollout, etc.);
- let developers **test locally** a flag value without break other people settings;
- keep some idea of **what changed** to avoid confusion.

Without a place to look at, flags become hidden in code or in many dashboards. That makes releases riskier and debugging harder.

## Solution

FlagDock give you:
- a **list** of flags (key, description, enabled, environment, rollout %, owner, last update);
- **toggle** the remote “default” value and see UI update;
- **local override** (stored in `localStorage`) so you can force on/off in your machine;
- an **audit log** with a simple list of events (create, enable, disable, rollout, override…);
- a **flag detail** area with the current source (override or remote) and a short list of last events;
- a **Demo** area where 4 example flags really change a fake UI, so the idea of runtime configuration is not only theory.

## Why feature flags matter

Feature flags help teams to:
- decouple **release in production** from **exposure to users**;
- do staged rollout and react fast when something is wrong;
- test in real production conditions (with safety rules) and not only in staging.

For frontend, flags are a layer of **runtime configuration**: the app checks a boolean (or a more complex value) and render different code paths, without a new deploy in each try.

## Technical decisions

- **React + TypeScript + Vite**: a stack that I use a lot, fast dev experience, and good for portfolio;
- **Tailwind** for a clean UI with little CSS files, good for a small app with a lot of layout;
- **Zustand** for a single place for flags, overrides, selected key, and audit log, without a big ceremony;
- **Zod** to validate the seed `flagData` on boot — a balance between “we care about data shape” and not building a full backend;
- **No router**: three tabs in one page keep the project honest and not like a big SaaS;
- The “remote” flags and seed audit are **in memory** from `flagData.ts` on every full reload, while **overrides** persist in the browser, so the demo is easy to reset and still show local work.

## Local override strategy

- Overrides are a map in Zustand: `flag key → { value, setAt }`.
- Only the overrides are saved with `persist` to `localStorage` under the name `flagdock-overrides`.
- In the UI, when a override exist, a badge show **“local override”** and the `evaluateFlag` function choose override value before the default from the “remote” flag.
- This mimic how real SDKs can allow local dev tools or query param, but in this repo it is of course only local storage.

## Trade-offs

- There is no real server and no real auth. “you@local” is fixed as the actor, what is ok for a mock.
- The **rollout %** is visual only. I do not do hash of user id or sticky assignment between sessions — a real app would.
- The audit list is in memory, so a refresh reset it to the **seed** list (I keep some old events in seed on purpose, so the page is not empty the first time).
- The list is **filtered by environment** in the header, so a flag that lives only in `development` not appear when you pick `production` — I think is realistic for a team view, but the Demo tab look up flags by key in **all** envs, so the 4 example flags can still be tested when you are in production filter on the list.

## What I would improve next

- a tiny mock API with **latency and sometimes error**, to practice loading and retry UI;
- more rich flag types (string / JSON) and not only on/off;
- user-level rollout simulation with a stable fake “user id” in local storage;
- export the audit to CSV;
- a11y and keyboard for the list + table mode for a lot of flags.

## Scripts

```bash
npm install
npm run dev
npm run build
```

## License

MIT — you can use for learning or as reference. If you mention the project, is welcome but not required.



