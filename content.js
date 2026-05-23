const {
  LOADING_TEXT,
  TRANSLATION_CLASS,
  getTargetLanguage,
  loadSettings,
  translateText,
  watchSettings
} = window.DiscordTranslatorConfig;
const {
  createTranslationRow,
  setTranslationRowText,
  shortenChannelTranslation,
  shortenReplyTranslation
} = window.DiscordTranslatorUI;

function getSourceText(element) {
  const clone = element.cloneNode(true);
  clone.querySelectorAll(`.${TRANSLATION_CLASS}`).forEach(node => node.remove());
  return clone.innerText.trim();
}

function getMessageSourceText(element) {
  const clone = element.cloneNode(true);
  clone.querySelectorAll(
    `.${TRANSLATION_CLASS}, [id^="message-reply-context-"], [class*="repliedMessage"]`
  ).forEach(node => node.remove());
  return clone.innerText.trim();
}

function getReplySourceText(element) {
  return getSourceText(element).replace(/\s+/g, ' ').trim();
}

function isInCurrentView(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom >= 0 &&
    rect.right >= 0 &&
    rect.top <= window.innerHeight &&
    rect.left <= window.innerWidth
  );
}

async function translateElement(element, { getText = getSourceText, isChannel = false, isReply = false } = {}) {
  if (element.dataset.translationState === 'pending' || element.dataset.translationState === 'done') {
    return;
  }

  const originalText = getText(element);
  if (!originalText) {
    element.dataset.translationState = 'skipped';
    return;
  }

  element.dataset.translationState = 'pending';
  const row = element.querySelector(`:scope > .${TRANSLATION_CLASS}`) || createTranslationRow({ isChannel });
  if (!row.parentElement) element.appendChild(row);
  setTranslationRowText(row, LOADING_TEXT);

  const targetLang = getTargetLanguage(originalText);
  if (!targetLang) {
    row.remove();
    element.dataset.translationState = 'skipped';
    return;
  }

  const translated = await translateText(originalText, targetLang);
  if (translated && translated.toLowerCase() !== originalText.toLowerCase()) {
    const displayText = getDisplayTranslation(translated, { isChannel, isReply });
    setTranslationRowText(row, displayText);
    element.dataset.translationState = 'done';
  } else {
    row.remove();
    element.dataset.translationState = 'skipped';
  }
}

function getDisplayTranslation(text, { isChannel = false, isReply = false } = {}) {
  if (isChannel) return shortenChannelTranslation(text);
  if (isReply) return shortenReplyTranslation(text);
  return text;
}

async function translateMessages() {
  const messages = document.querySelectorAll(
    '[id^="message-content-"]:not([data-translation-state]), [class*="messageContent"]:not([data-translation-state])'
  );

  for (const message of messages) {
    if (message.closest(`.${TRANSLATION_CLASS}`)) continue;
    if (!isInCurrentView(message)) continue;
    translateElement(message, { getText: getMessageSourceText });
  }
}

async function translateReplies() {
  const replies = document.querySelectorAll(
    '[id^="message-reply-context-"]:not([data-translation-state]), [class*="repliedMessage"]:not([data-translation-state])'
  );

  for (const reply of replies) {
    if (reply.closest(`.${TRANSLATION_CLASS}`)) continue;
    if (!isInCurrentView(reply)) continue;
    translateElement(reply, { getText: getReplySourceText, isReply: true });
  }
}

function cleanChannelText(text) {
  return text
    .replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '')
    .replace(/^[-\s#💬📌🤖🪙]+/g, '')
    .trim();
}

function getChannelContainer(element) {
  return element.closest('a[href*="/channels/"]') || element;
}

function getChannelSourceText(channelContainer) {
  const directName = channelContainer.querySelector('[class*="channelName"], [class*="name"]');
  return cleanChannelText(getSourceText(directName || channelContainer));
}

function removeDuplicateChannelRows(channel) {
  const rows = channel.querySelectorAll(`:scope .${TRANSLATION_CLASS}`);
  rows.forEach((row, index) => {
    if (index > 0) row.remove();
  });
}

async function translateChannels() {
  const channelNames = document.querySelectorAll(
    '[class*="channelName"], a[href*="/channels/"] [class*="name"]'
  );

  for (const channelName of channelNames) {
    const channel = getChannelContainer(channelName);
    removeDuplicateChannelRows(channel);
    if (channel.dataset.translationState === 'pending' || channel.dataset.translationState === 'done') continue;
    if (!channel.closest('nav') && !channel.closest('[class*="sidebar"]')) continue;
    if (channelName.closest(`.${TRANSLATION_CLASS}`)) continue;
    if (!isInCurrentView(channel)) continue;

    channel.querySelectorAll(`:scope .${TRANSLATION_CLASS}`).forEach(node => node.remove());
    translateElement(channel, { getText: getChannelSourceText, isChannel: true });
  }
}

let timeout = null;
function runTranslationCycle() {
  if (timeout) clearTimeout(timeout);
  timeout = setTimeout(() => {
    translateMessages();
    translateReplies();
    translateChannels();
  }, 400);
}

const observer = new MutationObserver(runTranslationCycle);

observer.observe(document.body, {
  childList: true,
  subtree: true
});

function clearTranslations() {
  document.querySelectorAll(`.${TRANSLATION_CLASS}`).forEach(node => node.remove());
  document.querySelectorAll('[data-translation-state]').forEach(element => {
    delete element.dataset.translationState;
  });
}

watchSettings(() => {
  clearTranslations();
  runTranslationCycle();
});

loadSettings(runTranslationCycle);
