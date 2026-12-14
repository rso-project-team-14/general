# Conventions for naming API endpoints

Date: 2026-12-14_10-25-02

Every service names its endpoints the same way:
- Paths name resources with nouns, and the HTTP method is the verb.
- A collection (many items, each with an ID) has a plural name, also when one item is read: `/challenges/{id}`.
- A singleton (exactly one per parent, no ID) has a singular name: `/challenges/{id}/progress`. It has no ID in the path, is a single object, and usually has only `GET` and `PATCH`.
- Path segments are lowercase kebab-case, with no trailing slash and no file extension.
- IDs are path segments. Filtering, sorting, and paging are query parameters with camelCase names.
- Nesting is at most one level, and only within the service that owns both resources. A resource owned by another service is reached through that service with a filter, for example `GET /api/participation/v1/participations?challengeId=...`.
- The current user is `me`.
- Methods: `GET` reads, `POST` on a collection creates (`201` with `Location`), `PATCH` changes fields, `PUT` only for real full replacement, `DELETE` removes.
- An action that is more than editing fields is `POST /{collection}/{id}/{verb}`, for example `POST /challenges/{id}/close`. A change of state is always such an action, even if it only changes a status field. A plain edit stays `PATCH`.
- Utility endpoints that are not resources (`/ping`, `/challenges/snapshot`, the health endpoints) are the only exceptions.

Of the styles for actions (a verb as a sub-path, a Google-style custom method `:verb`, or modelling the action as a field or a resource), the verb sub-path was chosen for every action.

Affected:
- `plan.md` section 1.6: new item "Endpoint naming", after "Base path and API versioning".
- `plan.md` section 1.6, "Response bodies": the example of a list that belongs to a resource was `/challenges/{id}/participations`. That path would have the `challenge` service serve data owned by `participation`, so it is replaced by `/companies/{id}/invite-codes`, with a pointer to the filter rule for lists owned by another service.

The existing endpoints (`/api/v1/ping`, the health endpoints, `/api/v1/challenges/snapshot`) already fit the rules, and the contracts in `api/` are still empty, so nothing else changed.

Source: decided in conversation with the user, who chose plural collections, singular singletons, and the verb sub-path (`POST /{collection}/{id}/{verb}`) for every action.
