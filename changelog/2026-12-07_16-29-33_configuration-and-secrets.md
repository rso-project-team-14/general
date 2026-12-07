# Configuration and secrets

Date: 2026-12-07 16:29:33 UTC

Replaced the configuration variables bullet in `plan.md` section 1.6 with a "Configuration" bullet. The services follow Twelve-Factor App configuration. `internal/config` reads the environment variables into a typed `Config` struct and validates it at startup, and the service fails fast when a required value is missing or invalid. A value is required only if the service uses it at its current stage. For local development the variables come from the environment or an optional `.env` file, and only `.env.example` with placeholder values is committed. No configuration server, Azure App Configuration, or separately managed etcd instance is used at this stage. The `internal/config` bullet in section 1.4 now says that it reads and validates the configuration.

In section 1.10, the same image runs in every environment, environment-specific configuration is kept in the Helm values of each environment without storing actual secrets in Git, and changes to environment-based configuration must trigger a rolling update of the affected Deployment.

Added item 16 to section 1.12: Azure Key Vault with Workload Identity and the Secrets Store CSI Driver is a possible later solution for secret management in production, not a decision.

Source: issue #25, agreed by both team members on 2026-12-07.
