# Stage 1.5: Clickable mockup

<!-- sha256: f3d4eb2b607b9f72f757e05bab7d6ca80e6c8d206bada03e778f62e9e643d61b -->

Back to [plan.md](../../plan.md). Previous stage: [Stage 1](stage-1-demo.md). Next stage: [Stage 2](stage-2-database-and-calls.md).

## Goal

Build a clickable mockup of the whole application, so it can be shown to customers before the real functionality is implemented. The mockup shows every screen and the way between them, filled with made-up data. Customer feedback is cheap to apply to the mockup, so the screens and the flow can change several times before any business logic is built.

The mockup has a second purpose: once the customers agree on it, it is the reference from which an agent recreates the same UI in the React application in `ui`. The mockup itself is not the frontend. Its code is not copied into the React application, but it is written so that an agent can understand the screens, the components, and the flow and rebuild them in React (see "Easy to rebuild in React" below). It does not depend on Stage 1 and changes nothing in the services.

## Who does what

- **Agents** build the mockup from the user stories (see "User stories" below), and apply the changes that come out of customer feedback. To check its work, an agent opens the file in a headless browser and clicks through it. No screenshots are made or kept: the team sees the screens by opening the file in a browser.
- **The team** agrees on the user stories, asks for changes to them with comments in the user stories document, shows the mockup to customers, and turns their feedback into changed user stories.

## Scope

### In scope
- One HTML file, `mockup/index.html` in the `ui` repository, with every screen of the user stories.
- **No dependencies.** The file opens with a double click in any current browser, directly from the disk (`file://`), with no server, no build step, and no internet connection. All CSS and JavaScript are inside the file. It loads no external scripts, stylesheets, fonts, or images, and uses no CDN. Icons and pictures are inline SVG or plain CSS.
- **Clickable.** Every button, link, and menu item leads somewhere. Moving between screens does not reload the page. Each screen has its own address in the URL hash (for example `#/challenges`), so the browser's back button works and a link to one screen can be shared. Forms accept input and show a believable result (for example a confirmation), but nothing is saved: reloading the page returns to the starting state.
- **Hardcoded sample data.** Every field shows a believable made-up value: names such as John Doe and Jane Smith, companies such as Acme d.o.o., organizations such as Green Future, Lorem ipsum for longer text, and amounts in EUR. The same thing has the same values on every screen: a challenge has one name, one goal, and one progress everywhere it appears.
- **Preview controls.** A small bar at the top of every screen, clearly set apart from the app itself, lets the person showing the mockup switch between scenarios, so customers can see the app from different sides:
  - **Role** (a dropdown): employee, employee in a department, or corporate admin. An employee exists on their own, and a department is only a container for employees, so "employee" is an employee who belongs to no department, in a company with or without departments. Switching shows that role's screens and navigation. "Employee in a department" shows what depends on departments, such as the department leaderboard and the impact of the department. Group challenges, with the groups formed for them, appear in every scenario.
  - **Company** (a dropdown): small company (about 20 employees) or larger company (about 300 employees), each without departments or with departments, so four choices in total. When the chosen company has no departments, "employee in a department" cannot be chosen as the role.
  - Every scenario has its own hardcoded data, so changing the company changes the names, numbers, departments, groups, and leaderboards on every screen. The data still follows the rules for employee data in `plan.md` 1.9: for example, a department with fewer than 5 employees shows no statistics.
  - The chosen role and company are part of the URL (for example `#/challenges?role=admin&company=small-departments`), so a link opens the same screen in the same scenario, and reloading keeps them. The roles are `employee`, `employee-department`, and `admin`. The companies are `small`, `small-departments`, `large`, and `large-departments`. A URL without them opens as `employee` in `small-departments`.
- **Story references.** A screen can cover several user stories, and a story can be spread over several screens. Every screen shows the IDs of the user stories it comes from (for example `US-03` and `US-11`) in a small line, set apart from the app itself like the preview controls. Hovering over an ID, or tapping it on a phone, shows a popup with the full text of that story, so whoever looks at the screen can check it against the story. The texts are copied into the mockup from the user stories document, which stays the only source: when a story changes, its copy in the mockup changes with it.
- **Easy to change.** The file is organized so that the changes asked for after a customer review take little work:
  - All sample data is in one data object at the top of the script, with one data set for each company scenario. Screens read their values from the data set of the chosen scenario, and no value is typed into the HTML twice. Changing a name or a number means changing it in one place.
  - Each screen is one clearly marked block that names the user stories it covers (for example `US-03`, `US-11`), in about the same order as the user stories. The texts of the stories are one list in the data section. Adding, removing, or reordering a screen touches only its own block and the route table.
  - Shared parts (the header, the navigation, cards, buttons, lists) are defined once and reused by every screen.
  - Colours, fonts, and spacing are CSS variables in one place, so the look can be changed without touching the screens.
  - Comment headers divide the file into sections (styles, data, shared parts, screens, navigation), so a reader finds a part without reading the whole file.
- **Easy to rebuild in React.** The file is plain JavaScript, but written in the shape of the React application it will become, so that an agent can translate it almost one to one:
  - Every shared part and every screen is a JavaScript function that takes its data as arguments (the future props) and returns its markup. It is named as the React component will be, in PascalCase, for example `ChallengeCard(challenge)` or `ChallengesScreen(data)`.
  - The sample data has the shape of the future API responses, following the response conventions in `plan.md` section 1.6, so it can become the mock data of the React application.
  - One route table maps each URL hash to its screen function, so the navigation can become the routes of the React application.
  - The preview controls and the story references are separate blocks, marked in a comment as part of the mockup only, so they are not rebuilt in the React application.
  - A comment at the top of the file describes the flow: every screen, the user stories it covers, and which action leads to which screen. An agent reads the flow there instead of working it out from the click handlers.
- **Follows the product rules.** Screens follow the rules for employee data in `plan.md` 1.9. The text of the UI is in English.
- **Works on a phone and on a computer.** The layout adapts to a narrow screen, as the real frontend will.

### Out of scope
- Any backend, API call, or network request.
- Real authentication. A login screen may be shown, but any input lets the user in.
- Saving anything between page loads.
- React, TypeScript, a build tool, or any package. The mockup is plain HTML, CSS, and JavaScript.
- Automated tests.
- Deployment. The file is shared as a file.
- Final visual design. The mockup has a clean, neutral look, and its colours and fonts are placeholders.
- A design tool such as Figma. The mockup file is the only description of the screens.
- Building the React UI. It is recreated from the mockup in a later stage.

## User stories

The user stories live in one Google Doc: [Mi: User stories](https://docs.google.com/document/d/1dmTmYZ5QVQDGkW71gLMZ3uer-vZLx6Y2cQ34MK2ni-s/edit). That document is the only copy, and it is not repeated here. The screens of the mockup are built from it, and each screen names the story it belongs to.

Each story has an ID (`US-01`, `US-02`, ...), a short name, and the story itself ("As a ..., I want ..., so that ...").

To ask for a change, a collaborator adds a comment on the part of the document it concerns. The change is then made in the document, and the mockup follows it. An agent works through the open comments with the `resolve-user-story-comments` skill in `general`. It sorts them into applicable, contradictory, and unclear, and asks the person running it about each one: whether to apply a change, whether to change `plan.md` for a contradictory comment or keep the plan, and which reading of an unclear comment is meant. The document changes only as that person decides.

## Checklist

- [ ] The user stories in the user stories document are agreed on by the team, with no open comments
- [ ] `mockup/index.html` exists in the `ui` repository and opens from the disk with a double click, with no server and no internet connection
- [ ] The browser's developer tools show no network request and no error while all screens are clicked through
- [ ] Every user story has its screens, and every button, link, and menu item leads somewhere
- [ ] Every screen shows the IDs of the user stories it comes from, and hovering over or tapping an ID shows the full text of the story
- [ ] Each screen has its own URL hash, and the back button works
- [ ] The preview controls switch between the three roles and the four company scenarios, "employee in a department" is offered only for a company with departments, and the URL keeps the chosen role and company
- [ ] All sample data is in one data object with one data set per company scenario, and within a scenario the same thing shows the same values on every screen
- [ ] Each screen is a separate block named after its user stories, shared parts are defined once, and colours and fonts are CSS variables
- [ ] Every shared part and screen is a function named like its future React component, the sample data follows the response conventions of `plan.md` 1.6, one route table maps the URL hashes to the screens, and the comment at the top describes the flow
- [ ] An agent has clicked through every screen in a headless browser
- [ ] The screens follow the rules for employee data in `plan.md` 1.9
- [ ] The layout works on a phone-sized screen and on a computer
- [ ] The mockup was shown to customers, and their feedback is recorded as changes to the user stories
