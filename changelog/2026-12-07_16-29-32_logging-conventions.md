# Logging conventions

Date: 2026-12-07 16:29:32 UTC

Extended the logging bullet in `plan.md` section 1.6. The services log with Go's standard `log/slog` library, as structured JSON to stdout, with the level set by `LOG_LEVEL`. The common fields, where they apply, are `time`, `level`, `service`, `msg`, `request_id`, `method`, `path`, `status`, and `duration_ms`. `X-Request-ID` is also passed on in calls to other services. Credentials, tokens, and sensitive user data are never logged. Until centralized logging is in place, `kubectl logs` is used for debugging. The accepted values and the default of `LOG_LEVEL` are not specified.

Added item 15 to section 1.12: centralized logging stays an open decision, chosen mainly by cost. Azure Monitor / Log Analytics is evaluated first because of its AKS integration, and Grafana Loki is the alternative. Centralized logging with log-based alerts is required for the corresponding project criterion. Logging to stdout does not depend on this choice.

The agreed proposal named the message field `message`. The plan uses `msg`, the default field name in `log/slog` and the name the existing implementations already use. This adjustment is still to be confirmed by the other team member during review.

Source: issue #24, agreed by both team members on 2026-12-07.
