<p align="center">
  <img src="docs/img/cover.png" alt="The building is the chart. Meridian Residences: one dashboard, three ways. Designed and built by Gus Bavia." width="100%">
</p>

<p align="center">
  <img alt="Power BI" src="https://img.shields.io/badge/Power%20BI-PBIP%20%C2%B7%20custom%20visual-F2C811?style=for-the-badge&labelColor=0c1018">
  <img alt="Microsoft Fabric" src="https://img.shields.io/badge/Microsoft%20Fabric-Desktop%20for%20Apps-0F9D9A?style=for-the-badge&labelColor=0c1018">
  <img alt="HTML" src="https://img.shields.io/badge/HTML-Canvas%202D%20%C2%B7%20no%20framework-E34F26?style=for-the-badge&logo=html5&logoColor=white&labelColor=0c1018">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-pbiviz-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0c1018">
  <br>
  <img alt="DAX and TMDL" src="https://img.shields.io/badge/DAX%20%C2%B7%20TMDL-star%20schema-C9A66B?style=for-the-badge&labelColor=0c1018">
  <img alt="Art first" src="https://img.shields.io/badge/Art%20first-fal.ai%20Nano%20Banana%20Pro-E0614A?style=for-the-badge&labelColor=0c1018">
  <img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-ECE6DA?style=for-the-badge&labelColor=0c1018">
  <a href="https://www.linkedin.com/in/gusbavia/"><img alt="LinkedIn: Gus Bavia" src="https://img.shields.io/badge/LinkedIn-gusbavia-0A66C2?style=for-the-badge&labelColor=0c1018&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2ZmZmZmZiI+PHBhdGggZD0iTTIwLjQ0NyAyMC40NTJoLTMuNTU0di01LjU2OWMwLTEuMzI4LS4wMjctMy4wMzctMS44NTItMy4wMzctMS44NTMgMC0yLjEzNiAxLjQ0NS0yLjEzNiAyLjkzOXY1LjY2N0g5LjM1MVY5aDMuNDE0djEuNTYxaC4wNDZjLjQ3Ny0uOSAxLjYzNy0xLjg1IDMuMzctMS44NSAzLjYwMSAwIDQuMjY3IDIuMzcgNC4yNjcgNS40NTV2Ni4yODZ6TTUuMzM3IDcuNDMzYy0xLjE0NCAwLTIuMDYzLS45MjYtMi4wNjMtMi4wNjUgMC0xLjEzOC45Mi0yLjA2MyAyLjA2My0yLjA2MyAxLjE0IDAgMi4wNjQuOTI1IDIuMDY0IDIuMDYzIDAgMS4xMzktLjkyNSAyLjA2NS0yLjA2NCAyLjA2NXptMS43ODIgMTMuMDE5SDMuNTU1VjloMy41NjR2MTEuNDUyek0yMi4yMjUgMEgxLjc3MUMuNzkyIDAgMCAuNzc0IDAgMS43Mjl2MjAuNTQyQzAgMjMuMjI3Ljc5MiAyNCAxLjc3MSAyNGgyMC40NTFDMjMuMiAyNCAyNCAyMy4yMjcgMjQgMjIuMjcxVjEuNzI5QzI0IC43NzQgMjMuMiAwIDIyLjIyMiAwaC4wMDN6Ii8+PC9zdmc+Cg=="></a>
  <a href="https://www.gusbavia.com"><img alt="Designed and built by Gus Bavia" src="https://img.shields.io/badge/designed%20%26%20built%20by-Gus%20Bavia-C9A66B?style=for-the-badge&labelColor=0c1018"></a>
</p>

# The building is the chart

**Meridian Residences** · *Every window is a home. Its light is the rent.*

A collections dashboard for a 28-storey residential tower where the building itself is the chart. Every window is one apartment, lit by its November fee status: warm when it's paid, amber when it's due this week, a slow red glow when it's overdue, dark when it's empty. Click a floor and you're on its plan. Click a window and you're inside the apartment, with a year of payments and every reminder that went out.

Company, people and numbers are fictional.

## One dashboard, three ways

The same design and the same semantic model, delivered three times. All three are here, ready to open.

| | What | Open it | The story |
|---|---|---|---|
| **01** | **Standalone HTML.** One file, no framework, no chart library: Canvas 2D, a homography and blend modes over generated plates | [`standalone/index.html`](standalone/index.html) | [1 Concept](docs/01-concept.md) · [2 Art first](docs/02-art-first-images.md) · [3 Measuring](docs/03-plates-and-measuring.md) |
| **02** | **A Power BI report page.** The same page, effects 1:1, running inside Power BI Desktop as a custom visual fed by the model | [`powerbi/MeridianResidences.pbip`](powerbi), page *Tower* | [4 Semantic model](docs/04-semantic-model.md) · [6 Inside Power BI](docs/06-power-bi-page.md) |
| **03** | **A Fabric app.** Rebuilt in Power BI Desktop for Apps on live DAX queries | [`residences-app/`](residences-app) | [5 Desktop for Apps](docs/05-desktop-for-apps.md) · [skill](skills/power-bi-desktop-for-apps/SKILL.md) |

**01 · Standalone HTML**, the floor plan: six homes on floor 18, the overdue one washed coral

<img src="docs/img/stills/floor-plan.jpg" width="100%" alt="01 Standalone HTML: the floor plan of floor 18">

**02 · Power BI report page**, the arrears ledger, running inside Power BI Desktop on the semantic model

<img src="docs/img/power-bi-page/ledger-page-in-power-bi-desktop.jpg" width="100%" alt="02 Power BI report page: the arrears ledger inside Power BI Desktop">

**03 · Fabric app**, the tower, built in Power BI Desktop for Apps on live DAX queries

<img src="docs/img/desktop-for-apps/08-app-ready-live-data.png" width="100%" alt="03 Fabric app: the tower view in Power BI Desktop for Apps">

## Why three ways

People asked two fair questions about this series. *"That's easy as an HTML file, but can you do it in Power BI itself?"* And: *"Aren't these just AI videos?"*

This repository is the answer to both. It is code, and you can open it. The design runs as a web page, as a page in a Power BI report and as an app on Fabric, from one semantic model, with the same numbers in all three.

The tool no longer decides what the output can look like. Power BI, Fabric apps, Desktop for Apps, a web page, Databricks: each one fits a different need, and the choice is about that need. The harder question is the one that was always there: is this the right question for the business, does it respect what the data really says, and does it help someone act.

## What's inside

| Folder | What |
|---|---|
| [`standalone/`](standalone) | The original single-file page (open `index.html`; add `?estatico` for a still render) |
| [`public/art/`](public/art) | The plates: tower day and night, section, ledger, floor plan, four interiors |
| [`src/`](src) | The seeded data generator and the measured geometry (homography, slab lines, ledger grid) |
| [`data/`](data) | The star schema as CSV, from the same seed |
| [`powerbi/`](powerbi) | The Power BI project: TMDL semantic model (data embedded, no source, no credentials) and the report with the *Tower* page |
| [`powerbi-visual/`](powerbi-visual) | The custom visual, compiled (`.pbiviz`): import it into any report |
| [`residences-app/`](residences-app) | The Fabric app from Power BI Desktop for Apps |
| [`prompts/app/`](prompts/app) | The prompt that built the app in Desktop for Apps |
| [`scripts/`](scripts) | Data export, the model builder and the record measure that feeds the visual |
| [`skills/`](skills) | A `SKILL.md` for the Desktop for Apps build: hand it to a coding agent |
| [`docs/`](docs) | The step by step, chapters 1 to 6, with screenshots |

## Run it

```bash
# 01 · the page: just open it
standalone/index.html

# 02 · the Power BI page: open in Power BI Desktop, page "Tower"
powerbi/MeridianResidences.pbip

# 03 · the app: open residences-app in Power BI Desktop for Apps
#      then point the connector at your published model:  npx rayfin connector add

# rebuild the data and the model from the seed
node scripts/export-data.mjs && node scripts/build-semantic-model.mjs
```

## What's not here

The repository shows the work and lets you open every version of it. Some of the craft stays with me: the exact image prompts and the edit chain behind the plates, the tool that ports an HTML page into a Power BI visual, and the playbooks for building the art-first page and the Power BI visual. If you want this kind of dashboard on your own data, or want to learn the method, [get in touch on LinkedIn](https://www.linkedin.com/in/gusbavia/) and subscribe on my website, [gusbavia.com](https://www.gusbavia.com).

## The data, in one paragraph

Tower A has 28 floors and six homes per floor. As of 5 Nov 2026: 139 paid, 14 due this week, 9 overdue, 6 vacant, USD 28,760 in arrears and 89.7% of November fees collected by value. Every figure on every version is computed from the same seeded rows; nothing an image model invented reaches the screen.

## Licence and credits

MIT, see [LICENSE](LICENSE). Use it, learn from it, build on it; a mention is appreciated, not required.
Fonts embedded in the visual: Hanken Grotesk and Instrument Serif, SIL Open Font License 1.1 (licences in [`powerbi-visual/fonts`](powerbi-visual/fonts)).
`residences-app/` starts from the Microsoft Rayfin data app template, which keeps its own licence.

**Designed and built by Gus Bavia** · [LinkedIn](https://www.linkedin.com/in/gusbavia/) · [gusbavia.com](https://www.gusbavia.com)
