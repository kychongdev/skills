---
name: commit-messages
description: Write clear git commit messages in Conventional Commits style. Use when committing changes, writing a commit message, or squashing commits.
---

# Commit messages

Use the Conventional Commits format:

```
<type>(<optional scope>): <short summary>

<optional body: what changed and why>
```

## Rules

- `type` is one of: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`.
- The summary uses the imperative mood ("add", not "added"), has no trailing period, and stays under 72 characters.
- The body explains *why* the change was made, not a line-by-line list of what changed.
- One logical change per commit. If the summary needs "and", consider splitting the commit.
- Mark breaking changes with `!` after the type (`feat!: ...`) and a `BREAKING CHANGE:` footer.

## Example

```
fix(auth): refresh token before it expires

Requests made in the last minute of a token's life failed with 401
because the refresh only ran after expiry.
```
