# Mockup preview controls for roles and company scenarios

Date: 2026-12-16_10-03-32

The Stage 1.5 mockup gets preview controls: a small bar at the top of every screen, set apart from the app, with two dropdowns. "Role" switches between employee, employee in a group, and corporate admin. "Company" switches between four scenarios: a small company (about 20 employees) or a larger company (about 300 employees), each without groups or with groups such as departments. "Employee in a group" can be chosen only for a company with groups. Every scenario has its own hardcoded data, which still follows the rules for employee data in `plan.md` 1.9 (for example, no statistics for a group with fewer than 5 employees). The chosen role and company are part of the URL, so a link opens the same scenario. The controls are one separate block, marked as part of the mockup only, so they are not rebuilt in the React application.

Affected:
- `docs/stages/stage-1-5-mockup.md`, "In scope": new item "Preview controls". "Easy to change" says the data object has one data set per company scenario. "Easy to rebuild in React" says the preview controls are kept apart and not rebuilt.
- `docs/stages/stage-1-5-mockup.md`, "Checklist": a new item for the preview controls, and the data item covers one data set per scenario.

Source: decided in conversation with the user, who wants customers to see the mockup as different roles (employee, corporate admin, employee in a group) and for different kinds of company (small or larger, with or without departments), with hardcoded data for every scenario.
