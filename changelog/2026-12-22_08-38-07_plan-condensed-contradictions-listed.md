# Plan condensed, and its contradictions listed as open decisions

Date: 2026-12-22_08-38-07

`plan.md` repeated many facts in several sections, so one change had to be made in several places. Each fact now has one home, and the other sections link to it. No decision changed, and the section numbers are the same, so existing links still work.

- 1.2, 1.3, 1.4: the repository of each service is a column of the table in 1.3, and the repository table in 1.4 is removed. The stack table links to the sections with the details.
- 1.4: the rules for the Go service structure and the `Makefile` are stated once.
- 1.5 and 1.10: where the databases and RabbitMQ run, and how services connect to them, is only in 1.10, as a table per environment. 1.5 keeps only what is specific to the local cluster.
- 1.6 and 1.10: the path rewrite of the gateway is described only in 1.10, and the health endpoints only in 1.6. 1.6 no longer says that the gateway adds the service name to the path, because it removes it.
- 1.11 and 1.13: the environments, the promotion, and the required checks are described only in 1.11.
- 1.13: a remark that quoted the source of the branch naming convention is removed.
- 1.14: the items no longer repeat the rule that nothing from the plan is copied, or the hash check, which is in the suggested text. The text to copy is unchanged.
- 1.12: items 1 to 10 keep their numbers. The container registry, already marked as open in 1.11, is item 11, and item 1 names the authorization model, already open in 1.9.
- 1.12, new part "Contradictions to resolve", items 12 to 23: where events are defined, paths of impact data, `status` in error bodies, HTTPS between services, who enforces the employee data rules, integration tests, contracts after implementation, how the services are deployed, the service port, the language of the documents, the state of issue #6, and MongoDB transactions. None of them is resolved here.

Source: requested in conversation with the user, who wants the plan without repetition and its contradictions listed as open items.
