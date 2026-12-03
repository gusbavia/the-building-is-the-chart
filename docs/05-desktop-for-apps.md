# 5 · The app, in Power BI Desktop for Apps

Power BI Desktop for Apps builds a data app (React, running on Fabric) from a chat, on top of a semantic model you already have. This chapter is the step by step I followed to rebuild the tower view as an app on the model from [chapter 4](04-semantic-model.md), with the real screens from my run.

The app lives in [`/residences-app`](../residences-app). The prompt is [`prompts/app/01-tower.md`](../prompts/app/01-tower.md).

## Before you start

- **Power BI Desktop for Apps**, installed from the Microsoft Store.
- **The semantic model, published.** Open `powerbi/MeridianResidences.pbip` in Power BI Desktop and publish it to a workspace. My workspace is enough to build and preview.
- **A project folder outside OneDrive.** Desktop for Apps would not create a project in a synced OneDrive folder; I used `C:\meridian-residences`.
- **The four files to attach:** `public/art/tower-night.webp`, `public/art/tower-day.webp`, `docs/img/approved-mock.png` and `standalone/index.html`.

## 1 · Attach the files and the model, paste the prompt

On "What kind of app do you want to create?", drag the four files into the chat bar, attach the semantic model with the data button, and paste the prompt from `prompts/app/01-tower.md`.

![The prompt with its attachments](img/desktop-for-apps/01-prompt-and-attachments.png)

Picking the model: the dialog lists every workspace you can see. Search for the model by name.

![Select a semantic model](img/desktop-for-apps/02-pick-the-semantic-model.png)

Why attach the HTML and not only the mock: the mock is a picture, the HTML is the spec. With `index.html` in the chat, Copilot reads the real layout, the CSS variables, the blend modes and the interactions instead of guessing them from pixels.

## 2 · Name the app and pick the folder

The folder button under the prompt sets the app name and where the project is written.

![App name and location](img/desktop-for-apps/03-name-and-folder.png)

## 3 · Let it scaffold

Desktop for Apps creates the project from its data app template (React, Vite, the Rayfin toolchain) and starts a live preview. Your prompt waits in the queue until setup is done.

![Project is scaffolding](img/desktop-for-apps/04-scaffolding.png)

![The prompt queued until the app is ready](img/desktop-for-apps/05-prompt-queued.png)

## 4 · Copilot at work

Copilot plans, then works through its built-in skills: schema discovery, DAX authoring, query design, visuals, app design, and the Rayfin connector skills. It reads the model's metadata first, which is why every table, column and measure in the model carries a description.

![Copilot working through its skills](img/desktop-for-apps/06-copilot-at-work.png)

## 5 · The trap: "the attached model could not be found"

On my first run Copilot built the shell and then stopped short of the data:

![The model was not found by the CLI identity](img/desktop-for-apps/07-model-not-found-login-trap.png)

The cause was not the model. The app talks to Fabric through the **Rayfin CLI**, and the CLI keeps **one login for the whole machine** (`~/.rayfin/auth.json`). Mine was signed in as a service principal from another project, and a service principal cannot see My workspace. So the model was "not found" and Copilot, correctly, refused to invent the data.

The fix, in a terminal in the app folder:

```bash
npx rayfin login status            # who is the CLI right now?
npx rayfin login                   # sign in as the account that owns the model
npx rayfin connector add           # register the semantic model connector, if it is not there yet
```

Then tell Copilot to connect: I wrote "please connect it to the data", and it wired the tower to the model, checked that the queries returned 168 homes and 168 windows, and rebuilt.

## 6 · The app, on live data

![The app on live data](img/desktop-for-apps/08-app-ready-live-data.png)

The figures match the HTML and the semantic model: the same headline, collection rate, arrears and floor register, now coming from DAX queries against the published model.

## 7 · Refine and publish

- **View and Edit.** Edit mode lets you select an element in the preview and send it to the chat as context ("this panel: match the spacing of the HTML").
- **Open in VS Code.** The project is a normal repo: `AGENTS.md` and `.agents/skills` brief any coding agent, and the preview in Desktop for Apps updates from the same folder. Edit in one place at a time.
- **Publish.** At the time of writing, publishing the app needs a workspace on a Fabric capacity. A model in My workspace is fine for building and previewing; to publish, put the model in a capacity workspace and point the connector at it (`npx rayfin connector add` again, or update `rayfin/rayfin.yml`).

## What to take from it

1. **Give the agent the spec, not just the picture.** The HTML, the plates and a model with descriptions on every field did more than any wording in the prompt.
2. **Check the CLI identity before you blame the model.** `npx rayfin login status` saves an hour.
3. **Ask for unavailable states, not invented data.** The prompt asks for loading, empty and error states, so when the data was missing the app said so instead of filling the screen with made-up numbers.

In this repo, `residences-app/rayfin/rayfin.yml` carries placeholders for the workspace and item ids. `npx rayfin connector add` writes yours.

Next: [6 · The same page, inside Power BI](06-power-bi-page.md)
