# Makefile gets a lint target with go vet and gofmt

Date: 2026-12-14_09-15-29

The Makefile of every Go service gets a third target, `make lint`. It runs `go vet ./...` and checks that every Go file is formatted with `gofmt`. It fails, and lists the unformatted files, if either check finds a problem. It only checks and never rewrites files. It uses only the tools that come with Go, so nothing has to be installed. Linting is run through `make lint` by people, agents, and the pipeline, the same way the tests are run through `make test`.

Affected:
- `plan.md` section 1.4, "Makefile of a Go service": three targets instead of two, a `make lint` row in the table, the linting rule in the text below it, and the `lint` target in the reference `Makefile`. Linting is no longer listed as a later target.
- `plan.md` section 1.11: the pull request workflow names `make lint` and `make test` for its lint and unit test steps.
- `plan.md` section 1.14, item 5: the Makefile targets that a `CLAUDE.md` does not repeat now include `make lint`, and linting is no longer an example of an extra command.
- `docs/stages/stage-1-demo.md`: the in-scope Makefile item and the checklist item now include the `lint` target, and the checklist requires `make lint` to pass.

Source: decided in conversation with the user, who asked for a linting step in the Makefile and chose `go vet` plus a `gofmt` check over golangci-lint and over `go vet` alone. No service repository had a lint target or a linter configuration before this change.
