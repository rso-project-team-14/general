# Event catalog and business-flow decisions removed from the plan

Date: 2026-12-14_10-31-24

The concrete events and the open questions about the business flow between `participation`, `challenge`, and `donation-impact` are part of the business logic, not shared infrastructure. They are removed from the plan and will be planned in the stage document of the stage that implements them. Section 1.7 now holds only the rules shared by every event: the broker, the exchange, delivery, queues, failures, idempotency, the envelope, and payload versioning.

Removed or changed in `plan.md`:
- Section 1.7: the routing keys `challenge.completed` and `donation.authorized`, the queue example `challenge.challenge-completed`, the event catalog (`ChallengeCompleted` from `participation` to `challenge`, `DonationAuthorized` from `challenge` to `donation-impact`, with their payloads), and the paragraph saying that `ChallengeCompleted` is only published after validation in `participation`. A new paragraph says that events, producers, consumers, routing keys, and payloads are planned in the stage documents. The "Not finished" note no longer lists routing keys, event names, and payloads. The envelope example uses `<EventName>` and `<service>` instead of a real event. The idempotency rule describes the MongoDB variant generally instead of naming `challenge_db`.
- Section 1.12: items 7 (donation timing), 8 (personal challenges), and 9 (user identity in events) are removed. The old items 10, 11, and 12 are now 7, 8, and 9, and the references to them in sections 1.4 and 1.6 are updated.

The removed content, for when the stage is planned:
- `ChallengeCompleted` (participation to challenge): `participationId`, `challengeId`, `companyId`, `userId`, `completedAt`. Published only after the submission passed validation, so it carried no validity flag.
- `DonationAuthorized` (challenge to donation-impact): `donationId`, `challengeId`, `companyId`, `organizationId`, `amount`, `currency`, `sourceChallengeIds`.
- Open question on donation timing: a donation on every successful completion (capped by the remaining budget, using the amount per success), or once when the group goal is reached.
- Open question on personal challenges: whether they use the same flow as group challenges, whether their goal is one completion by that user, and whether they also trigger a donation.
- Open question on user identity in events: whether `DonationAuthorized` and `ChallengeCompleted` carry `userId`, so `donation-impact` can attribute personal impact with anonymity enforced only in its company-facing read API, or whether events carry no user data.

Source: decided in conversation with the user, who wants the event catalog and the open questions about the business flow out of the plan, to be planned in the stages.
