window.DiscordTranslatorConfig = (() => {
  const translationCache = new Map();
  const TRANSLATION_CLASS = 'discord-translator-result';
  const LOADING_TEXT = '...';
  const CHANNEL_TRANSLATION_MAX_LENGTH = 42;
  const TRANSLATION_CACHE_LIMIT = 500;
  const DEFAULT_SETTINGS = {
    outputMode: 'primary',
    sourceLanguage: 'nonEnglish',
    primaryLanguage: 'en',
    secondaryLanguage: 'vi'
  };

  let settings = { ...DEFAULT_SETTINGS };

  function detectSourceLanguage(text) {
    if (/[\u3400-\u9FFF]/.test(text)) return 'chinese';
    if (/[\u3040-\u30FF]/.test(text)) return 'japanese';
    if (/[\uAC00-\uD7AF]/.test(text)) return 'korean';
    if (/[\u0400-\u04FF]/.test(text)) return 'russian';
    if (/[ăâđêôơưĂÂĐÊÔƠƯáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/.test(text)) return 'vietnamese';
    if (/[^\u0000-\u007F]/.test(text)) return 'nonEnglish';
    const letters = text.match(/[A-Za-z]/g) || [];
    return letters.length >= 3 ? 'english' : 'other';
  }

  function getTargetLanguage(text) {
    const sourceLanguage = detectSourceLanguage(text);
    if (!matchesConfiguredSource(sourceLanguage)) return null;

    const targetLanguage = settings.outputMode === 'secondary'
      ? settings.secondaryLanguage
      : settings.primaryLanguage;

    if (isSameLanguageRoute(sourceLanguage, targetLanguage)) return null;
    return targetLanguage;
  }

  function matchesConfiguredSource(sourceLanguage) {
    if (settings.sourceLanguage === 'nonEnglish') return sourceLanguage !== 'english' && sourceLanguage !== 'other';
    return settings.sourceLanguage === sourceLanguage;
  }

  function isSameLanguageRoute(sourceLanguage, targetLanguage) {
    return (
      (sourceLanguage === 'chinese' && targetLanguage === 'zh-CN') ||
      (sourceLanguage === 'japanese' && targetLanguage === 'ja') ||
      (sourceLanguage === 'korean' && targetLanguage === 'ko') ||
      (sourceLanguage === 'vietnamese' && targetLanguage === 'vi') ||
      (sourceLanguage === 'russian' && targetLanguage === 'ru') ||
      (sourceLanguage === 'english' && targetLanguage === 'en')
    );
  }

  async function translateText(text, targetLang) {
    if (!text || !text.trim()) return null;

    const cacheKey = `${targetLang}:${text}`;
    if (translationCache.has(cacheKey)) return translationCache.get(cacheKey);

    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');

      const data = await response.json();
      const result = data[0].map(part => part[0]).join('');

      cacheTranslation(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Translation failed:', error);
      return null;
    }
  }

  function cacheTranslation(cacheKey, result) {
    if (translationCache.size >= TRANSLATION_CACHE_LIMIT) {
      translationCache.delete(translationCache.keys().next().value);
    }
    translationCache.set(cacheKey, result);
  }

  function loadSettings(callback) {
    if (!chrome?.storage?.sync) {
      callback();
      return;
    }

    chrome.storage.sync.get(DEFAULT_SETTINGS, storedSettings => {
      settings = normalizeSettings(storedSettings);
      callback();
    });
  }

  function normalizeSettings(storedSettings) {
    const migratedSourceTargets = storedSettings.sourceTargets || {};
    return {
      ...DEFAULT_SETTINGS,
      ...storedSettings,
      sourceLanguage: storedSettings.sourceLanguage || inferLegacySourceLanguage(storedSettings),
      primaryLanguage: storedSettings.primaryLanguage || migratedSourceTargets.chinese || storedSettings.chinesePrimary || DEFAULT_SETTINGS.primaryLanguage,
      secondaryLanguage: storedSettings.secondaryLanguage || migratedSourceTargets.latin || storedSettings.englishTargetLanguage || storedSettings.englishPrimary || DEFAULT_SETTINGS.secondaryLanguage
    };
  }

  function inferLegacySourceLanguage(storedSettings) {
    if (storedSettings.sourceTargets) return 'nonEnglish';
    return storedSettings.translateEnglish || storedSettings.englishToVietnamese ? 'english' : DEFAULT_SETTINGS.sourceLanguage;
  }

  function watchSettings(callback) {
    if (!chrome?.storage?.onChanged) return;

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'sync') return;
      const patch = Object.fromEntries(Object.entries(changes).map(([key, value]) => [key, value.newValue]));
      settings = normalizeSettings({ ...settings, ...patch });
      callback();
    });
  }

  return {
    CHANNEL_TRANSLATION_MAX_LENGTH,
    LOADING_TEXT,
    TRANSLATION_CLASS,
    getTargetLanguage,
    loadSettings,
    translateText,
    watchSettings
  };
})();
