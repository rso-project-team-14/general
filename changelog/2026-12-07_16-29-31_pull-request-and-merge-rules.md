# Pull request and merge rules

Date: 2026-12-07 16:29:31 UTC

Replaced the "Still to be agreed in issue #5" block in `plan.md` section 1.13 with a "Pull requests and merging" subsection: no direct pushes to `main`, one required approval per pull request, required CI checks once CI/CD is set up, squash and merge, automatic deletion of merged branches, and Conventional Commits for commit messages and pull request titles. The pull request title is used as the squash commit message on `main`. The subsection notes that the GitHub settings and CI/CD checks that enforce these rules are not configured in every repository yet. The branch naming convention is unchanged.

In section 1.11, deployment to `staging` is now stated as automatic and promotion to `production` as manual, which replaces "can require an approval". The pull request checks become required once the workflows exist. How the manual promotion is triggered is left to the implementation.

Source: issue #5, agreed by both team members on 2026-12-07.
