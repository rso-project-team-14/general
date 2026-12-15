# make test shows a coloured result per package

Date: 2026-12-14_09-39-04

`make test` now shows the result of each package on its own line, in green if the package passed and in red if it failed. A package fails when a test fails or when it does not compile. The failing tests themselves are also red. The output ends with a summary line, green "PASS: all tests passed" or red "FAIL: some tests failed", and the target still fails if any test failed. It uses only `go test`, `bash`, and `awk`, so nothing has to be installed. The colours are plain ANSI codes, which terminals and the GitHub Actions log both show. The Makefile runs its recipes with `bash` and `pipefail`, so a failing `go test` is not hidden by the pipe to `awk`.

Affected:
- `plan.md` section 1.4, "Makefile of a Go service": the `make test` row of the table, the sentence about the tools the targets use, and the reference `Makefile` (`SHELL`, `.SHELLFLAGS`, the colour variables, and the new `test` recipe).

The reference `Makefile` was tested with a passing package, a failing test, and a package that does not compile.

Source: decided in conversation with the user, who asked for test results per package, red if anything fails and green otherwise.
