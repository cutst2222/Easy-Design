export const openUrl = (url) => {
  window.open(url, "_blank", "noopener,noreferrer");
};

export const openLibrary = () => {
  const url = typeof chrome !== "undefined" && chrome.runtime
    ? chrome.runtime.getURL("library.html")
    : "/library.html";
  openUrl(url);
};

export const copyText = async (value) => {
  await navigator.clipboard.writeText(value);
};
