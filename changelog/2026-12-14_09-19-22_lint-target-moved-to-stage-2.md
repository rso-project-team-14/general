# Lint target moved from Stage 1 to Stage 2

Date: 2026-12-14_09-19-22

Stage 1 stays as simple as possible, so the `lint` target of the Makefile is not part of it. Stage 1 adds only `build` and `test`, and Stage 2 adds `lint` and requires `make lint` to pass. The target itself, as defined in `plan.md` section 1.4, is unchanged.

Affected:
- `plan.md` section 1.4, "Makefile of a Go service": says that `build` and `test` are added in Stage 1 and `lint` in Stage 2.
- `docs/stages/stage-1-demo.md`: the in-scope Makefile item and the checklist item are back to the `build` and `test` targets, and the in-scope item says that `lint` comes in Stage 2.
- `docs/stages/stage-2-database-and-calls.md`: a new in-scope item and a new checklist item for the `lint` target and a passing `make lint`.

Source: decided in conversation with the user, who wants Stage 1 to stay really simple and linting to be added in Stage 2.
