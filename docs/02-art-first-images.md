# 2 · Art first: how the images were made

I draw the screen as a picture before I write any code. A template gives you a template; an image model, given a precise brief, gives you a composition you would not have reached on your own. Then you only spend code on what you have already seen and approved.

All images were made with **Nano Banana Pro** on [fal.ai](https://fal.ai). The exact prompts and the edit chain are not published; the patterns that made them work are below.

## Step 1 · Three directions, three models

I wrote three directions for the same brief and ran each one on three models:

| Direction | The idea |
|---|---|
| Twilight tower | The building itself is the dashboard |
| Dollhouse section | A cutaway model, every apartment visible |
| Facade ledger | The elevation drawn flat, as a spreadsheet |

![Three directions on three models](img/model-comparison/compare.jpg)

Nano Banana Pro won on the two things that matter for a plate: true 16:9 and believable material and light. GPT Image 1.5 came back in 3:2 and repeated floor numbers in the register (15, 14, 15). FLUX.2 max invented its own figures and filled the ledger table with nonsense. The full-size originals are in [`img/model-comparison`](img/model-comparison).

The prompt pattern that works for UI mocks:

1. Open with the frame: *"High-fidelity 16:9 desktop web dashboard UI screen, full screen, no browser chrome, no device frame."*
2. Give real content with real labels: the tower name, the KPI tiles, the card text, the legend.
3. Describe style in terms you can check: materials (travertine, bronze glass), light (blue hour, soft volumetric dusk), typography (a geometric sans for labels, a serif for the name).
4. Close with *"all text spelled exactly as given"*.

The approved mock:

![Approved mock](img/approved-mock.png)

The numbers in it (91%, USD 412k) are the model's, not mine. They never reach the page.

## Step 2 · From mock to plates

A mock is a picture of a dashboard. A plate is the photograph underneath it, with nothing on top. Each view needed its own plate, so I used the **edit** endpoint on the approved image, in small steps:

| Plate | Edits | What the steps did |
|---|---|---|
| Tower, night | 3 | Strip every label and card; pull the camera back to show all 28 floors; extend the sky and city to full bleed and push the evening 20 minutes later |
| Tower, day | 1 | Relight the same photograph to late morning, pixel for pixel, so the window geometry is shared |
| Section | 2 | A clean model photograph in a white studio, front facade removed |
| Ledger | 1 | The flat night elevation, UI removed, every window the same dim light |
| Floor plan | 1 | A presentation-board plan, no text, six homes along the south facade |
| Interiors | 1 | One 2 by 2 sheet of four interiors, cropped into the 1-bed, 2-bed, 3-bed and penthouse |

Phrases that did the heavy lifting in the edits:

- *"Remove every text, number, label, logo, card, panel... so the photograph fills the whole 16:9 frame edge to edge."*
- *"Set every apartment window to the same soft, dim, neutral warm interior light, all identical: no red, no amber, no dark windows."* The plate must be neutral, because the code adds the status.
- *"Keep the camera, the framing and every element exactly where it is, pixel for pixel."* This is what made the day plate line up with the night plate.

## Step 3 · Fixing what the model got wrong

Image models are bad at counting. The tower did not come back with exactly 28 identical floors, and the section model came back seven floors short, with five apartment columns instead of six. I fixed both in Python: on the tower, measured five clean floors and repeated them up to 28; on the section, added the sixth column and the missing floors, then relit a night version with colour masks. The ledger plate had its window lights removed by taking a per-floor minimum, and the day ledger is the same plate inverted into a paper print.

That is the honest part of art first: the model gives you the look, and you still do the carpentry.

## Cost

Nine fal calls for the final plates, about USD 2.70, plus the nine drafts of step 1 at about USD 0.15 each.

Next: [3 · Plates and measuring](03-plates-and-measuring.md)
