# AGENTS.md

## Required Workflow

1. Read `README.md` before changing implementation.
2. Keep changes scoped to the requested extension behavior.
3. Preserve valid Chrome Manifest V3 structure.
4. Run `./scripts/verify.sh` after code or manifest changes.
5. Report changed files, validation run, and remaining risks.

## Project Standards

- Keep the extension simple and useful.
- Prefer direct, readable JavaScript over framework code.
- Avoid adding dependencies unless they solve a real problem.
- Do not commit secrets, credentials, cookies, tokens, or private Discord content.
- Treat privacy and external network calls as security-sensitive changes.

## Security Rules

- Ask before adding new host permissions.
- Do not log message contents except for local debugging requested by the user.
- Do not store Discord content unless the feature explicitly requires it.
- Avoid `innerHTML` for dynamic translated text when plain DOM APIs are enough.

## Done Criteria

- `manifest.json` parses as JSON.
- `content.js` passes JavaScript syntax check.
- Documentation is updated when behavior, permissions, or privacy impact changes.
