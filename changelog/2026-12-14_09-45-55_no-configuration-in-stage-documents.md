# Stage documents hold scope only, configuration lives in the plan

Date: 2026-12-14_09-45-55

A stage document now says only how much of each service and of the UI is implemented in that stage: what is in scope, what is out of scope, which tests are expected, and the checklist. It does not define or repeat configuration, such as the `Makefile`, the structure of a service, the tools, or where the databases run. That is in Part 1 of `plan.md`, and the stage document links to the section. When the configuration changes, the plan is changed and the stage documents stay as they are. In the other direction, the plan no longer says in which stage a part of the configuration is introduced. That is scope, so it is in the stage documents.

Affected:
- `plan.md` section 1.4, "Structure of a Go service": the sentences naming the directories created in Stage 1 and in Stage 2 are replaced by a rule: a service creates only the parts its current stage needs, and the stage document says which.
- `plan.md` section 1.4, "Makefile of a Go service": the sentence saying that `build` and `test` are added in Stage 1 and `lint` in Stage 2 is removed.
- `plan.md` section 2.3: new paragraph "What a stage document contains".
- `plan.md` section 2.4: the remark that Stage 1 has no database and client tests is replaced by a pointer to the stage document.
- `docs/stages/stage-1-demo.md`: the list of directory names, the `Makefile` targets, and the `make test` and `make build` commands are removed. The stage now asks for building and testing with the `Makefile` from the plan, and lists linting as out of scope (it starts in Stage 2). The internal directory names are replaced by the parts they hold (logic, HTTP side, database part, outgoing-call part).
- `docs/stages/stage-2-database-and-calls.md`: the description of where the databases run (managed in AKS, in the cluster locally) is replaced by a link to `plan.md` 1.5 and 1.10. The `lint` target and the `make` commands are removed, and linting is in scope as "the code passes the linting from `plan.md` 1.4". The internal directory names and "applied at startup" are replaced by the parts and by "the migrations are in place".
- `CLAUDE.md`, working rule 6: stage documents contain no configuration.

What is implemented in which stage is unchanged: linting still starts in Stage 2, and the database, outgoing-call, and migration parts still come in Stage 2.

Source: decided in conversation with the user, who does not want configuration (for example how the `Makefile` looks) in the stage documents, because it belongs to the plan and should be updated there, while stages say only how much of the services and the UI is implemented.
