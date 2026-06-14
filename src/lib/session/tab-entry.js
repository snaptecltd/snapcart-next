export const TAB_ENTRY_PATH_KEY = "snapcart_tab_entry_path";
export const HOME_MARKETING_POPUP_SEEN_KEY = "snapcart_home_marketing_popup_seen";

const WINDOW_NAME_STATE_PREFIX = "snapcart_tab_state:";

function readFallbackState() {
  try {
    if (!window.name?.startsWith(WINDOW_NAME_STATE_PREFIX)) {
      return {};
    }

    return JSON.parse(window.name.slice(WINDOW_NAME_STATE_PREFIX.length)) || {};
  } catch {
    return {};
  }
}

function writeFallbackState(state) {
  try {
    window.name = `${WINDOW_NAME_STATE_PREFIX}${JSON.stringify(state)}`;
  } catch {
    // Ignore storage failures in restricted browser contexts.
  }
}

export function getTabSessionValue(key) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    if (window.sessionStorage) {
      return window.sessionStorage.getItem(key);
    }
  } catch {
    // Fall back to window.name below.
  }

  const fallbackState = readFallbackState();
  return Object.prototype.hasOwnProperty.call(fallbackState, key) ? fallbackState[key] : null;
}

export function setTabSessionValue(key, value) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    if (window.sessionStorage) {
      window.sessionStorage.setItem(key, String(value));
      return;
    }
  } catch {
    // Fall back to window.name below.
  }

  const fallbackState = readFallbackState();
  fallbackState[key] = String(value);
  writeFallbackState(fallbackState);
}

export function getOrSetTabEntryPath(pathname) {
  if (typeof window === "undefined") {
    return null;
  }

  const fallbackEntryPath = readFallbackState()[TAB_ENTRY_PATH_KEY];
  if (fallbackEntryPath) {
    return fallbackEntryPath;
  }

  const existingPath = getTabSessionValue(TAB_ENTRY_PATH_KEY);
  if (existingPath) {
    return existingPath;
  }

  const entryPath = pathname || window.location.pathname || "/";
  setTabSessionValue(TAB_ENTRY_PATH_KEY, entryPath);
  return entryPath;
}
