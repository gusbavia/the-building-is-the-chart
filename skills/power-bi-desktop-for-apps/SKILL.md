---
name: power-bi-desktop-for-apps
description: Rebuild an existing HTML dashboard as a live data app in Power BI Desktop for Apps (Fabric apps), on a published semantic model, the way the Meridian Residences app was built. Covers the model prerequisites, the prompt pattern, the Rayfin CLI login trap, refining in VS Code and publishing. Use when someone wants their dashboard as an app on Fabric, fed by DAX queries, without writing the app from scratch.
---

# Power BI Desktop for Apps

You are turning a dashboard you already have (an HTML study, a mock, a set of plates) into a data app that runs on Fabric and reads a semantic model through DAX queries. Desktop for Apps scaffolds a React app and drives it with Copilot; your job is to give it the spec and the data, and to unblock the environment.

Reference: `docs/05-desktop-for-apps.md` (with screenshots), `prompts/app/01-tower.md`, `residences-app/`.

## Prerequisites

1. **A semantic model with descriptions on every table, column and measure.** Copilot reads the metadata before it writes DAX; descriptions are your instructions to it. Here: `powerbi/MeridianResidences.pbip`, built by `scripts/build-semantic-model.mjs`.
2. **Published** to a workspace you own (My workspace is enough to build and preview).
3. **A project folder outside OneDrive.**
4. **The spec files:** the plates, the approved mock and the original `index.html`.

## Process

1. In "What kind of app do you want to create?", attach the files and the semantic model, set the app name and folder, paste the prompt.
2. Write the prompt like a brief, not a wish (see `prompts/app/01-tower.md`):
   - the business purpose in two sentences;
   - the data: which measures and tables, read the metadata first;
   - "the attached index.html is the original: match its layout, typography, colours and interactions";
   - one screen per prompt, numbered parts;
   - rules: one shared query per dataset, the model's format strings, loading, empty and error states, validate at desktop and phone widths;
   - "give me a short plan, build it, run the build, tell me what you could not match".
3. Let it scaffold; the prompt is queued until setup ends.
4. If Copilot says the model cannot be found, fix the login (below), then ask it to connect to the data.
5. Check the numbers against the model (here: the 13 validated figures in `docs/06`).
6. Refine with Edit mode (select an element, send it as context) or open the folder in VS Code with any coding agent: `AGENTS.md` and `.agents/skills` are its brief. Edit in one place at a time.
7. Publish from Desktop for Apps to a workspace on a Fabric capacity.

## The trap that costs an hour

The app reaches Fabric through the **Rayfin CLI**, and the CLI holds **one login for the whole machine** (`~/.rayfin/auth.json`). If that login is a service principal or another account, it cannot see your model, and Copilot builds an empty shell ("the attached model could not be found by the current CLI identity").

```bash
npx rayfin login status      # check first
npx rayfin login             # the account that owns the model
npx rayfin connector add     # register the semantic model connector if it is missing
```

## Tips

- Attach the HTML, not only the picture: it carries the CSS variables, the blend modes and the interactions.
- Ask for unavailable states. When the data is missing, a good app says so instead of inventing numbers.
- Keep geometry in the model (`geo_shape`): any front end can then draw the facade without re-measuring.
- Power BI Desktop rejects a table named `Measures` ("Unsupported Table name"); use `_Measures`.
- The connector ids live in `rayfin/rayfin.yml`. Don't commit yours: this repo ships placeholders.
