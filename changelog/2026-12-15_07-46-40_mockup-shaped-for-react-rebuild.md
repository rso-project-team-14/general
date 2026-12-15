# Mockup is written so an agent can rebuild it in React

Date: 2026-12-15_07-46-40

The Stage 1.5 mockup has a second purpose: once customers agree on it, it is the reference from which an agent recreates the same UI in the React application. Its code is not copied, but it is written in the shape of the React application it will become:
- Every shared part and every screen is a plain JavaScript function that takes its data as arguments (the future props), returns its markup, and is named as the React component will be, in PascalCase.
- The sample data has the shape of the future API responses, following the response conventions in `plan.md` section 1.6.
- One route table maps each URL hash to its screen function.
- A comment at the top of the file describes the flow: every screen, its user story, and which action leads to which screen.

To see how the mockup looks, an agent opens it in a headless browser, clicks through it, and takes a screenshot of each screen. No design tool such as Figma is used: the mockup file is the only description of the screens. Building the React UI is out of scope for this stage.

The options considered were: plain HTML and JavaScript with no structure for React; plain HTML and JavaScript written in the shape of React (chosen); Preact with `htm` inlined into the file; React and Babel inlined into the file; a small React app built into one HTML file; and a design tool such as Figma. The chosen option keeps every earlier requirement (one file, no dependencies, opens offline) and makes the translation to React close to one to one.

Affected:
- `docs/stages/stage-1-5-mockup.md`: the goal names the React rebuild as a second purpose. "Who does what" says how an agent sees the mockup. The rule about screen blocks refers to the route table. New in-scope item "Easy to rebuild in React". Two new out-of-scope items (a design tool, building the React UI). Two new checklist items.

Source: decided in conversation with the user, who chose the React-shaped plain HTML option so that an agent can later recreate the UI in React.
