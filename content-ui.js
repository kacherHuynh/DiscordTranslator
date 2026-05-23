window.DiscordTranslatorUI = (() => {
  const {
    CHANNEL_TRANSLATION_MAX_LENGTH,
    LOADING_TEXT,
    TRANSLATION_CLASS
  } = window.DiscordTranslatorConfig;

  function createTranslationRow({ isChannel = false } = {}) {
    const row = document.createElement(isChannel ? 'span' : 'div');
    row.className = TRANSLATION_CLASS;
    Object.assign(row.style, {
      color: isChannel ? '#2ecc71' : '#a3a3a3',
      fontSize: isChannel ? '0.75em' : '0.85em',
      marginTop: isChannel ? '2px' : '4px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '6px',
      fontStyle: isChannel ? 'italic' : 'normal',
      lineHeight: '1.25',
      maxWidth: isChannel ? 'calc(100% - 8px)' : '100%',
      minWidth: '0',
      overflow: 'hidden'
    });

    const text = document.createElement('span');
    text.dataset.translationText = 'true';
    Object.assign(text.style, {
      minWidth: '0',
      overflow: isChannel ? 'hidden' : 'visible',
      textOverflow: isChannel ? 'ellipsis' : 'clip',
      whiteSpace: isChannel ? 'nowrap' : 'normal'
    });
    text.innerText = LOADING_TEXT;

    if (isChannel) {
      row.appendChild(text);
    } else {
      row.append(createTranslationIcon(), text);
    }
    return row;
  }

  function createTranslationIcon() {
    const icon = document.createElement('span');
    Object.assign(icon.style, {
      color: '#2ecc71',
      fontWeight: 'bold',
      fontSize: '0.9em',
      cursor: 'default',
      flex: '0 0 auto',
      whiteSpace: 'nowrap'
    });
    icon.innerText = '文A';
    return icon;
  }

  function setTranslationRowText(row, text) {
    const textNode = row.querySelector('[data-translation-text="true"]');
    if (textNode) textNode.innerText = text;
  }

  function shortenChannelTranslation(text) {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized.length <= CHANNEL_TRANSLATION_MAX_LENGTH) return normalized;
    return `${normalized.slice(0, CHANNEL_TRANSLATION_MAX_LENGTH - 1).trim()}…`;
  }

  function shortenReplyTranslation(text) {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized.length <= 140) return normalized;
    return `${normalized.slice(0, 139).trim()}…`;
  }

  return {
    createTranslationRow,
    setTranslationRowText,
    shortenChannelTranslation,
    shortenReplyTranslation
  };
})();
