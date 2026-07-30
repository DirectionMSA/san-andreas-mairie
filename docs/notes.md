# Notes and architecture

- RBAC with Role <-> Permission mapping.
- Ownership-based permissions: e.g., space:update_own allows owners to edit their own spaces.
- Account requests stored in accountRequest table; admins review.
- Blacklist entries stored in `blacklist` with addedBy reference.
- AuditLog model available for future logging of admin actions.

Email format rule

- New users (when auto-created) will have an email of the form `Firstname.xxx@msa.com` where `xxx` are the first three letters of the last name in lowercase.
- Example: Pierre Dupont -> pierre.dup@msa.com
