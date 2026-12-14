# Stage 1.5: Clickable mockup

<!-- sha256: 0a6b3c53662287d275c75effe9b34de9ea91bc9b5d269dea0b8aa2ad5ac806b0 -->

Back to [plan.md](../../plan.md). Previous stage: [Stage 1](stage-1-demo.md). Next stage: [Stage 2](stage-2-database-and-calls.md).

## Goal

Build a clickable mockup of the whole application, so it can be shown to customers before the real functionality is implemented. The mockup shows every screen and the way between them, filled with made-up data. Customer feedback is cheap to apply to the mockup, so the screens and the flow can change several times before any business logic is built.

The mockup is not the frontend. It shares no code with the React application in `ui`, and nothing in it is reused later. It does not depend on Stage 1 and changes nothing in the services.

## Who does what

- **Agents** build the mockup from the user stories (see "User stories" below), and apply the changes that come out of customer feedback.
- **The team** agrees on the user stories, asks for changes to them with comments in the user stories document, shows the mockup to customers, and turns their feedback into changed user stories.

## Scope

### In scope
- One HTML file, `mockup/index.html` in the `ui` repository, with every screen of the user stories.
- **No dependencies.** The file opens with a double click in any current browser, directly from the disk (`file://`), with no server, no build step, and no internet connection. All CSS and JavaScript are inside the file. It loads no external scripts, stylesheets, fonts, or images, and uses no CDN. Icons and pictures are inline SVG or plain CSS.
- **Clickable.** Every button, link, and menu item leads somewhere. Moving between screens does not reload the page. Each screen has its own address in the URL hash (for example `#/challenges`), so the browser's back button works and a link to one screen can be shared. Forms accept input and show a believable result (for example a confirmation), but nothing is saved: reloading the page returns to the starting state.
- **Hardcoded sample data.** Every field shows a believable made-up value: names such as John Doe and Jane Smith, companies such as Acme d.o.o., organizations such as Green Future, Lorem ipsum for longer text, and amounts in EUR. The same thing has the same values on every screen: a challenge has one name, one goal, and one progress everywhere it appears.
- **Easy to change.** The file is organized so that the changes asked for after a customer review take little work:
  - All sample data is in one data object at the top of the script. Screens read their values from it, and no value is typed into the HTML twice. Changing a name or a number means changing it in one place.
  - Each screen is one clearly marked block, named after the user story it belongs to (for example `US-03`), in the same order as the user stories. Adding, removing, or reordering a screen touches only its own block and the navigation.
  - Shared parts (the header, the navigation, cards, buttons, lists) are defined once and reused by every screen.
  - Colours, fonts, and spacing are CSS variables in one place, so the look can be changed without touching the screens.
  - Comment headers divide the file into sections (styles, data, shared parts, screens, navigation), so a reader finds a part without reading the whole file.
- **Follows the product rules.** Screens for a company show aggregated results only (counts and sums), never the names of individual employees. The text of the UI is in English.
- **Works on a phone and on a computer.** The layout adapts to a narrow screen, as the real frontend will.

### Out of scope
- Any backend, API call, or network request.
- Real authentication. A login screen may be shown, but any input lets the user in.
- Saving anything between page loads.
- React, TypeScript, a build tool, or any package. The mockup is plain HTML, CSS, and JavaScript.
- Automated tests.
- Deployment. The file is shared as a file.
- Final visual design. The mockup has a clean, neutral look, and its colours and fonts are placeholders.

## User stories

The user stories live in one Google Doc: [Mi: User stories](https://docs.google.com/document/d/1dmTmYZ5QVQDGkW71gLMZ3uer-vZLx6Y2cQ34MK2ni-s/edit). That document is the only copy, and it is not repeated here. The screens of the mockup are built from it, and each screen names the story it belongs to.

Each story has an ID (`US-01`, `US-02`, ...), a short name, and the story itself ("As a ..., I want ..., so that ...").

To ask for a change, a collaborator adds a comment on the part of the document it concerns. The change is then made in the document, and the mockup follows it.

## Checklist

- [ ] The user stories in the user stories document are agreed on by the team, with no open comments
- [ ] `mockup/index.html` exists in the `ui` repository and opens from the disk with a double click, with no server and no internet connection
- [ ] The browser's developer tools show no network request and no error while all screens are clicked through
- [ ] Every user story has its screens, and every button, link, and menu item leads somewhere
- [ ] Each screen has its own URL hash, and the back button works
- [ ] All sample data is in one data object, and the same thing shows the same values on every screen
- [ ] Each screen is a separate block named after its user story, shared parts are defined once, and colours and fonts are CSS variables
- [ ] Company screens show no employee names
- [ ] The layout works on a phone-sized screen and on a computer
- [ ] The mockup was shown to customers, and their feedback is recorded as changes to the user stories
