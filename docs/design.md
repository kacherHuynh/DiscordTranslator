# Design

## Goal

Discord Auto-Translator translates visible Discord messages and channel names in the browser with minimal setup.

## Architecture

The extension uses a Manifest V3 content script:

- `manifest.json` grants access to Discord pages.
- `manifest.json` grants request access to `translate.googleapis.com` for translation fetches.
- `manifest.json` exposes a popup for translation settings.
- `content-config.js` owns language routing, storage-backed settings, and Google Translate calls.
- `content-ui.js` owns translation row rendering and sidebar shortening.
- `content.js` runs after Discord finishes initial page loading and renders translations.
- `popup.html`, `popup.css`, and `popup.js` provide a small settings UI.
- `shortcuts.html`, `shortcuts.css`, and `shortcuts.js` provide a shortcut settings page.
- `background.js` listens for Chrome command shortcuts and toggles output mode.
- A `MutationObserver` watches for new messages, channel switches, and sidebar updates.
- Translation results are appended into the existing Discord DOM.

## Translation Flow

1. Find untranslated message, reply preview, and channel text nodes.
2. Skip nodes that are outside the current viewport.
3. Show a small loading row below the original text.
4. Mark each element as `data-translation-state="pending"` to avoid duplicate work.
5. Remove reply preview nodes from normal message extraction to avoid duplicate quote translation.
6. Clean channel labels by removing common emoji and prefix symbols.
7. Send text to Google Translate's web translation endpoint.
8. Cache the returned translation in memory.
9. Replace the loading row only when translation differs from the original text.
10. Shorten channel and reply-preview translations for readability.

## Language Routing

- Popup settings choose one source scope, one primary target, one secondary target, and the active output mode.
- Source scope options include Non-English, Chinese, Japanese, Korean, Vietnamese, English, and Russian.
- Primary defaults to English. Secondary defaults to Vietnamese.
- Quick output switches between current Primary and Secondary targets.
- Keyboard shortcuts can open the popup and toggle the active output mode.
- Popup changes are stored in Chrome sync storage and trigger the visible Discord view to retranslate.

## Data Handling

Translation cache exists only in memory for the current page session.

User translation preferences are stored in Chrome sync storage.

Discord text selected for translation is sent to Google Translate. This is the main privacy tradeoff.

## Constraints

- Discord does not expose a stable public DOM contract for this use case.
- Selectors rely on stable DOM fragments such as `message-content-`, `messageContent`, `message-reply-context-`, `repliedMessage`, `channelName`, and `name`.
- Google Translate's web endpoint is unofficial and may change or stop working.
- Content scripts run in the context of Discord pages and must avoid disrupting Discord's React-managed DOM.

## Security Considerations

- Keep host permissions narrow.
- Do not collect, persist, or exfiltrate Discord content beyond translation requests.
- Use DOM text APIs instead of `innerHTML` for dynamic translated content.
- Document any new external service, storage behavior, or permission change before release.

## Future Improvements

- Improve source-language detection beyond the current lightweight heuristic.
- Add full extension enable/disable toggle.
- Move translation calls to an extension service worker if browser permission or CORS behavior requires it.
- Add manual smoke test checklist for Discord UI behavior.
