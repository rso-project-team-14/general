# Project renamed from Butterfly Give to Mi

Date: 2026-12-09 22:35:49 UTC

The project is now called Mi. Replaced the name "Butterfly Give" with "Mi" in the title and the product summary of `plan.md` (section 1.1), in `docs/stages/stage-1-demo.md` (goal), in `CLAUDE.md`, and in the header comment of `kind/cluster.yaml`.

Names derived from the old name are renamed too:
- The local kind cluster is now `mi` instead of `butterfly` (`kind/cluster.yaml` and `plan.md` section 1.5). An existing local cluster named `butterfly` has to be deleted and created again.
- The RabbitMQ exchange is now `mi.events` and its dead-letter exchange `mi.events.dlx`, instead of `butterfly.events` and `butterfly.events.dlx` (`plan.md` section 1.7).

The file name of the original project brief, `RSO_Ekipa14_Butterfly.pdf`, is unchanged because it is the original document. Earlier changelog entries keep the old name.

Source: decided by the user in a conversation with Claude on 2026-12-09.
