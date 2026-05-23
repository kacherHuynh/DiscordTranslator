const DEFAULT_SETTINGS = {
  outputMode: 'primary',
  sourceLanguage: 'nonEnglish',
  primaryLanguage: 'en',
  secondaryLanguage: 'vi'
};

const SOURCE_OPTIONS = [
  ['nonEnglish', 'Non-English'],
  ['chinese', 'Chinese'],
  ['japanese', 'Japanese'],
  ['korean', 'Korean'],
  ['vietnamese', 'Vietnamese'],
  ['english', 'English'],
  ['russian', 'Russian']
];

const LANGUAGE_OPTIONS = [
  ['en', 'English'],
  ['vi', 'Vietnamese'],
  ['zh-CN', 'Chinese'],
  ['ja', 'Japanese'],
  ['ko', 'Korean'],
  ['ru', 'Russian']
];

const sourceLanguage = document.getElementById('sourceLanguage');
const primaryMode = document.getElementById('primaryMode');
const secondaryMode = document.getElementById('secondaryMode');
const primaryLanguage = document.getElementById('primaryLanguage');
const secondaryLanguage = document.getElementById('secondaryLanguage');
const shortcutsButton = document.getElementById('shortcutsButton');
const openPopupShortcut = document.getElementById('openPopupShortcut');
const toggleShortcut = document.getElementById('toggleShortcut');
let currentSettings = { ...DEFAULT_SETTINGS };

function optionLabel(options, value) {
  return options.find(([optionValue]) => optionValue === value)?.[1] || value;
}

function populateSelect(select, options) {
  options.forEach(([value, label]) => {
    const option = document.createElement('option');
    option.value = value;
    option.innerText = label;
    select.appendChild(option);
  });
}

function normalizeSettings(settings) {
  const sourceTargets = settings.sourceTargets || {};
  return {
    ...DEFAULT_SETTINGS,
    ...settings,
    sourceLanguage: settings.sourceLanguage || 'nonEnglish',
    primaryLanguage: settings.primaryLanguage || sourceTargets.chinese || settings.chinesePrimary || DEFAULT_SETTINGS.primaryLanguage,
    secondaryLanguage: settings.secondaryLanguage || sourceTargets.latin || settings.englishTargetLanguage || settings.englishPrimary || DEFAULT_SETTINGS.secondaryLanguage
  };
}

function render(settings) {
  sourceLanguage.value = settings.sourceLanguage;
  primaryLanguage.value = settings.primaryLanguage;
  secondaryLanguage.value = settings.secondaryLanguage;
  primaryMode.innerText = optionLabel(LANGUAGE_OPTIONS, settings.primaryLanguage);
  secondaryMode.innerText = optionLabel(LANGUAGE_OPTIONS, settings.secondaryLanguage);
  primaryMode.classList.toggle('active', settings.outputMode === 'primary');
  secondaryMode.classList.toggle('active', settings.outputMode === 'secondary');
}

function save(nextSettings) {
  currentSettings = normalizeSettings({ ...currentSettings, ...nextSettings });
  chrome.storage.sync.set(nextSettings);
  render(currentSettings);
}

populateSelect(sourceLanguage, SOURCE_OPTIONS);
populateSelect(primaryLanguage, LANGUAGE_OPTIONS);
populateSelect(secondaryLanguage, LANGUAGE_OPTIONS);

chrome.storage.sync.get(DEFAULT_SETTINGS, settings => {
  currentSettings = normalizeSettings(settings);
  render(currentSettings);
});

chrome.commands.getAll(commands => {
  commands.forEach(command => {
    const shortcut = command.shortcut || 'Not set';
    if (command.name === '_execute_action') openPopupShortcut.innerText = shortcut;
    if (command.name === 'toggle-output-mode') toggleShortcut.innerText = shortcut;
  });
});

sourceLanguage.addEventListener('change', () => {
  save({ sourceLanguage: sourceLanguage.value });
});

primaryMode.addEventListener('click', () => {
  save({ outputMode: 'primary' });
});

secondaryMode.addEventListener('click', () => {
  save({ outputMode: 'secondary' });
});

primaryLanguage.addEventListener('change', () => {
  save({ primaryLanguage: primaryLanguage.value });
});

secondaryLanguage.addEventListener('change', () => {
  save({ secondaryLanguage: secondaryLanguage.value });
});

shortcutsButton.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('shortcuts.html') });
});
