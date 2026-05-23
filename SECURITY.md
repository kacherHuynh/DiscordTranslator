# Security Policy

## Supported Status

This extension is currently a local development project. It is not yet published or versioned for broad distribution.

## Privacy Model

The extension reads visible Discord message and channel text from the browser DOM. Text selected for translation is sent to Google Translate's web translation endpoint.

Do not use this extension in Discord channels containing confidential, sensitive, regulated, or private information that should not be sent to a third-party translation service.

## Reporting Issues

If you find a security or privacy issue, report:

- What data may be exposed.
- Which file or behavior is involved.
- Steps to reproduce.
- Suggested mitigation, if known.

## Security Guidelines

- Do not add broad host permissions without documenting the reason.
- Do not store Discord content unless explicitly required by a reviewed feature.
- Do not commit secrets, tokens, cookies, API keys, or private Discord data.
- Do not add analytics or external services without updating `README.md` and `docs/design.md`.
