# Conventions for response bodies and pagination

Date: 2026-12-14_10-10-49

Every service shapes its JSON responses the same way:
- The HTTP status code carries the result. There is no `success` or `status` field in the body.
- A single resource is returned as the object itself, with no envelope.
- A list is always returned as `{"items": [...], "nextCursor": "..."}`, never as a bare top-level array.
- A list that belongs to one resource and can grow gets its own list endpoint instead of being embedded, so a single resource never needs paging.
- Field names are camelCase, as in the event payloads.
- Every field is always present, and a field with no value is `null`.
- Money is an object, `{"amount": <cents>, "currency": "<ISO 4217>"}`.

Every list endpoint is paginated from the start, with cursor pagination: `?limit=<n>&cursor=<cursor>`, an opaque cursor, `limit` 20 by default and at most 100 (a larger value is lowered, not rejected), `nextCursor` `null` on the last page, a fixed order that ends with a unique field, and no total count unless an endpoint adds a `total` field.

Errors stay `application/problem+json`. The reference is updated from RFC 7807 to RFC 9457, which replaced it with the same format. A validation error lists the invalid fields in an extra `errors` field, an array of `{"field", "message"}`.

The single-resource shape was chosen over a `data` envelope on every response: lists are still uniform, and single objects need no extra nesting or an always-`null` `meta` field.

Affected:
- `plan.md` section 1.6: new items "Response bodies" and "Pagination", and the "Errors" item extended.
- `plan.md` section 1.7: the snapshot endpoint is paginated like every list (see 1.6).

The planned contracts in `api/` are still empty, so none of them had to change. The Stage 1 ping response is a single object and already fits.

Source: decided in conversation with the user, who chose bare objects for single resources with one wrapper for lists, `null` for every field without a value, and cursor pagination defined now for every list endpoint.
