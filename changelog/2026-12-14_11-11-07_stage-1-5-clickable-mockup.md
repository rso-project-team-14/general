# Stage 1.5: clickable mockup

Date: 2026-12-14_11-11-07

A new stage between Stage 1 and Stage 2: a clickable mockup of the whole application, to show customers before the real functionality is implemented. The mockup is one HTML file, `mockup/index.html` in the `ui` repository. It has no dependencies, opens from the disk with a double click, and works with no server and no internet connection. It is clickable, with one URL hash per screen, and it shows hardcoded made-up data that is consistent across screens. It is organized so that changes after customer reviews are easy: all sample data in one data object, one block per screen named after its user story, shared parts defined once, and colours and fonts as CSS variables. Company screens show aggregated results only. The mockup shares no code with the React frontend.

The stage document is initialized with the goal, the scope, and the checklist. The user stories, which decide the screens, are still to be written. The roles from the product summary (employee, company, charity organization) are listed as a starting point.

Affected:
- `docs/stages/stage-1-5-mockup.md`: new.
- `plan.md` section 1.4: the layout of `general` lists the new stage document, and the `ui` row of the repository table mentions the mockup.
- `plan.md` section 2.3: new row for Stage 1.5.
- `docs/stages/stage-1-demo.md`: the next stage is Stage 1.5.
- `docs/stages/stage-2-database-and-calls.md`: the previous stage is Stage 1.5.
- `CLAUDE.md`: the `ui` row of the repository table mentions the mockup and no longer says that the repository is still to be created.

Source: decided in conversation with the user, who asked for a Stage 1.5 with a dependency-free, clickable one-page HTML mockup with hardcoded values, organized so that later changes are easy, to be followed by user stories.
