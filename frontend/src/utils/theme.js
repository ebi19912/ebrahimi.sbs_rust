const STORAGE_KEY = 'color-scheme';

function getSystemPrefersDark() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export function getStoredScheme() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export function getResolvedTheme() {
  const stored = getStoredScheme();
  if (stored) return stored;
  return getSystemPrefersDark() ? 'dark' : 'light';
}

export function applyColorScheme(storedOverride) {
  const metaContent = storedOverride === 'dark' || storedOverride === 'light' ? storedOverride : 'light dark';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', metaContent);
  }
  const resolved = storedOverride || (getSystemPrefersDark() ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  return resolved;
}

/**
 * Two-state toggle following Modern Web Guidance:
 * - Target = opposite of currently rendered scheme
 * - If target matches current system preference, remove stored override so site follows OS again
 * - Otherwise store literal 'light' or 'dark'
 */
export function toggleColorScheme() {
  const current = getResolvedTheme();
  const target = current === 'dark' ? 'light' : 'dark';
  const systemTheme = getSystemPrefersDark() ? 'dark' : 'light';

  try {
    if (target === systemTheme) {
      localStorage.removeItem(STORAGE_KEY);
      return applyColorScheme(null);
    } else {
      localStorage.setItem(STORAGE_KEY, target);
      return applyColorScheme(target);
    }
  } catch {
    return applyColorScheme(target);
  }
}

export function subscribeColorScheme(onChange) {
  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      const resolved = applyColorScheme(getStoredScheme());
      onChange(resolved);
    }
  };

  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const handleMedia = () => {
    // Never remove a stored override on OS change; only re-apply resolved class if following system
    const resolved = applyColorScheme(getStoredScheme());
    onChange(resolved);
  };

  window.addEventListener('storage', handleStorage);
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', handleMedia);
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (mq && mq.removeEventListener) {
      mq.removeEventListener('change', handleMedia);
    }
  };
}
