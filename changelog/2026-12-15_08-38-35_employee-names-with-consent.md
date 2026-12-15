# Companies see employee names only with the employee's consent

Date: 2026-12-15_08-38-35

Company views were strictly anonymous: counts and sums only, never an employee's name. Now a company can see the name of an individual employee if that employee agreed to share it with their company, for example so that the company can give prizes. Company views still show counts and sums, and never employee IDs. An employee can withdraw the consent at any time, and their name is then no longer shown. The Donation & Impact service still enforces the rule in its read API. Which service records the consent is decided when the business logic is planned.

Affected:
- `plan.md` section 1.1: the product summary says companies see employee names only with consent.
- `plan.md` section 1.9: the privacy rule for company views is rewritten as above.
- `docs/stages/stage-1-5-mockup.md`: the product rule in the scope and the checklist item allow names of employees who agreed.

Source: two comments on story US-09 in the user stories Google Doc ("We want employee names" and "we want corporate admin to know the employees so they can give the prizes"), and the user's decision, while working through the comments with the `resolve-user-story-comments` skill, to change the plan so that names are shown only with the employee's consent.
