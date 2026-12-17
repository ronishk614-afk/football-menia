# Security Specification — Football Ultimate Firestore Rules

## 1. Data Invariants
- Every `/users/{userId}` document is strictly owned by `request.auth.uid == userId`, requires a verified email (`request.auth.token.email_verified == true`), and forbids cross-user reads or collection listing.
- Every `/leaderboard/{userId}` document contains zero PII (no email, phone, or auth tokens), is keyed by `request.auth.uid == userId`, and can only be written by its verified owner.
- All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), `username` is bounded (`1..20`), `avatar` is bounded (`1..16`), `lineup` is capped at `<= 11` entries, `matchHistory` is capped at `<= 30` entries, and `createdAt` / `updatedAt` are bound strictly to `request.time`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read on `/users/{uid}` -> `PERMISSION_DENIED`
2. Cross-user read (`uidA` reading `/users/{uidB}`) -> `PERMISSION_DENIED`
3. Unverified email write (`email_verified: false`) -> `PERMISSION_DENIED`
4. Identity spoofing (`ownerId != request.auth.uid`) -> `PERMISSION_DENIED`
5. Shadow field injection (`{ ..., isAdmin: true }`) -> `PERMISSION_DENIED`
6. Oversized document ID (`> 128` chars or invalid chars) -> `PERMISSION_DENIED`
7. Oversized `username` (`> 20` chars) or `lineup` (`> 11` items) -> `PERMISSION_DENIED`
8. Negative or overflow `coins` (`-500` or `9999999999`) -> `PERMISSION_DENIED`
9. Client-forged `createdAt` or `updatedAt` timestamp != `request.time` -> `PERMISSION_DENIED`
10. Mutating immutable `ownerId` or `createdAt` on update -> `PERMISSION_DENIED`
11. Listing `/users` collection -> `PERMISSION_DENIED`
12. Deleting or overwriting another user's `/leaderboard/{uidB}` entry -> `PERMISSION_DENIED`
