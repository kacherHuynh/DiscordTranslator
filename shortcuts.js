const openPopupShortcut = document.getElementById('openPopupShortcut');
const toggleShortcut = document.getElementById('toggleShortcut');
const openShortcutSettings = document.getElementById('openShortcutSettings');

chrome.commands.getAll(commands => {
  commands.forEach(command => {
    const shortcut = command.shortcut || 'Not set';
    if (command.name === '_execute_action') openPopupShortcut.innerText = shortcut;
    if (command.name === 'toggle-output-mode') toggleShortcut.innerText = shortcut;
  });
});

openShortcutSettings.addEventListener('click', () => {
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});
