# Discord Auto-Translator

A simple Chrome extension that translates Discord chat messages and channel names in the browser.

## What It Does

- Runs on `https://*.discord.com/*`.
- Watches Discord DOM updates for new messages and sidebar channel names.
- Translates only currently visible message and channel elements.
- Translates reply preview text when it is visible.
- Supports a configurable source scope, primary target, secondary target, and quick primary/secondary switch.
- Sends detected text to Google Translate's web translation endpoint.
- Appends translated text below messages or beside channel names.
- Caches translations in memory to reduce duplicate translation requests.
- Supports keyboard shortcuts for opening the popup and toggling Primary/Secondary output.

## Current Status

This project is a lightweight local Chrome extension. It is useful for personal testing and iteration, but it is not yet packaged for Chrome Web Store release.

## Install Locally

1. Open Chrome.
2. Go to `chrome://extensions`.
3. Enable `Developer mode`.
4. Click `Load unpacked`.
5. Select this project folder.
6. Open Discord in the browser.

## Use

1. Load the extension folder from `chrome://extensions`.
2. Open or reload `https://discord.com`.
3. Open a server/channel with non-English messages.
4. Wait a few seconds after messages appear.
5. Translations should show below messages with a green `文A` marker.
6. Channel translations appear below the original channel name in a shortened form.
7. Click the extension icon to configure source scope, primary target, secondary target, and quick output mode.
8. Click `Keyboard shortcuts` in the popup to view shortcuts and open Chrome shortcut settings.

After changing local files, reload the extension from `chrome://extensions`, then reload the Discord tab. Existing tabs do not always receive updated content scripts automatically.

## Project Files

- `manifest.json`: Chrome extension manifest.
- `content-config.js`: Translation settings, language routing, and Google Translate calls.
- `content-ui.js`: Shared translation row rendering and sidebar shortening helpers.
- `content.js`: Discord page script that detects visible text and renders translations.
- `popup.html`, `popup.css`, `popup.js`: Extension settings popup.
- `shortcuts.html`, `shortcuts.css`, `shortcuts.js`: Extension shortcut settings page.
- `background.js`: Handles Chrome keyboard commands.
- `icons/`: Extension icon source and Chrome icon sizes.
- `docs/design.md`: Behavior, architecture, and tradeoffs.
- `scripts/verify.sh`: Canonical local verification command.
- `SECURITY.md`: Security and privacy notes.
- `AGENTS.md`: Repo-specific operating rules for coding agents.

## Verify

Run:

```sh
./scripts/verify.sh
```

The script checks that `manifest.json` is valid JSON and extension JavaScript files have valid syntax.

## Privacy Note

Detected Discord text is sent to Google Translate's web translation endpoint. Do not use this extension in channels containing sensitive, confidential, or regulated information.

The manifest grants host access to Discord and `translate.googleapis.com` so the content script can read Discord page content and request translations.

## Known Limitations

- Discord class names can change and break selectors.
- The translation endpoint is unofficial and can be rate-limited or changed.
- Only visible DOM content is translated.
- Off-screen content is skipped until it enters the current view.
- Language settings are persisted with Chrome sync storage.
- Language detection uses lightweight browser-side heuristics before selecting each source language's configured target.
- Chrome controls shortcut assignment; users can edit shortcuts at `chrome://extensions/shortcuts`.

## Troubleshooting

- If nothing appears, reload the extension and then reload the Discord tab.
- Confirm the extension has permission for `discord.com`.
- Open DevTools on the Discord tab and check the console for `Translation failed` errors.
- If Discord changed its DOM again, update selectors in `content.js`.
