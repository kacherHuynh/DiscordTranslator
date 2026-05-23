const DEFAULT_OUTPUT_MODE = 'primary';

chrome.commands.onCommand.addListener(command => {
  if (command === 'toggle-output-mode') {
    toggleOutputMode();
  }
});

function toggleOutputMode() {
  chrome.storage.sync.get({ outputMode: DEFAULT_OUTPUT_MODE }, settings => {
    const outputMode = settings.outputMode === 'primary' ? 'secondary' : 'primary';
    chrome.storage.sync.set({ outputMode });
  });
}
