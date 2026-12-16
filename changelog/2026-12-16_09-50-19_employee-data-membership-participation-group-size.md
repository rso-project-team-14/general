# Employee data: membership, participation, and a minimum group size

Date: 2026-12-16_09-50-19

The rule for employee names in company views is replaced by three rules, written with the GDPR in mind:
- **Membership data** (name, work email, group, active or removed) is visible to the corporate admin in a member list, to invite, remove, and group members. Its legal basis is the company's legitimate interest in running its own program, not consent, and employees are told about it in a privacy notice when they join.
- **Participation data** (what an employee completed, contributed, and answered) is anonymous by default for the corporate admin and for other employees. An employee can choose to show their own results to the corporate admin, to other employees, or to both: first in a setup step at their first sign-in, then in their settings at any time. Not showing results has no consequence, and participation data is never used to evaluate employees.
- **Minimum group size**: no count, sum, leaderboard, or list of feedback or answers is shown for a set of fewer than 5 employees.

Employee IDs are still never shown, and the Donation & Impact service still enforces the rules in its read API.

Why: in the employer and employee relationship, consent is rarely freely given under the GDPR, so the previous rule, which rested only on consent, was weak. A company already knows its own staff, so a member list is low risk when it is limited to what membership management needs. The risk is in linking employees to what they did, so that part stays anonymous and is shown only by the employee's own voluntary choice. Small groups can identify people even without names, so a minimum size protects the anonymity.

Affected:
- `plan.md` section 1.1: companies see their members and the aggregated results, and individual results only if the employee chooses to show them.
- `plan.md` section 1.9: the item about company views is replaced by the item "Employee data" with the three rules above.
- `docs/stages/stage-1-5-mockup.md`: the product rule in the scope and the checklist item point to the rules in `plan.md` 1.9 instead of repeating them.
- `.claude/skills/resolve-user-story-comments/SKILL.md`: the example of a middle way follows the new rule.

Source: decided in conversation with the user, after a discussion of the GDPR and showing employee names, together with an open comment on US-18 in the user stories Google Doc about removing employees who no longer work at the company. The user asked for the three rules and for an employee story with a welcome setup at the first sign-in where the employee sets the visibility of their results.
