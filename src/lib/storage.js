const hasChromeStorage = () =>
  typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;

export const loadDesignState = async () => {
  const defaults = { favorites: [], recent: [] };
  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.get(defaults, (result) => resolve(result));
    });
  }

  try {
    return JSON.parse(localStorage.getItem("easy-design-state")) ?? defaults;
  } catch {
    return defaults;
  }
};

export const saveDesignState = async (state) => {
  if (hasChromeStorage()) {
    return new Promise((resolve) => chrome.storage.local.set(state, resolve));
  }

  localStorage.setItem("easy-design-state", JSON.stringify(state));
};
