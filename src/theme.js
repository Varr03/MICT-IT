const STORAGE_KEY = 'theme';

function isTheme(value) {
  return value === 'light' || value === 'dark';
}

export function initializeTheme({ window, document, button, currentLabel, actionLabel, status }) {
  // Keep the theme module limited to appearance; registration data never enters storage.
  let storage;
  let savedTheme;

  try {
    storage = window.localStorage;
    const value = storage.getItem(STORAGE_KEY);
    if (isTheme(value)) savedTheme = value;
  } catch {
    status.textContent = 'Your theme preference could not be saved. It will apply for this visit.';
  }

  let theme = savedTheme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  function applyTheme(nextTheme) {
    theme = nextTheme;
    document.documentElement.dataset.theme = theme;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    currentLabel.textContent = `Current theme: ${theme}`;
    actionLabel.textContent = `Activate to use ${theme === 'dark' ? 'light' : 'dark'} theme.`;
  }

  applyTheme(theme);
  button.addEventListener('click', () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);

    try {
      if (!storage) {
        status.textContent = 'Your theme preference could not be saved. It will apply for this visit.';
        return;
      }
      storage.setItem(STORAGE_KEY, nextTheme);
      status.textContent = '';
    } catch {
      status.textContent = 'Your theme preference could not be saved. It will apply for this visit.';
    }
  });

  return { getTheme: () => theme };
}
