// Runs in the page head, before React: Chrome can announce that the site is
// installable before the app is running, and the event is kept for Pwa.tsx.
// preventDefault() holds back Chrome's own mini-infobar; Pwa.tsx offers it
// instead, at most once a week.
export const pwaInitScript = `
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bip=e;window.dispatchEvent(new Event('araben:installable'))});
window.addEventListener('appinstalled',function(){window.__bip=null});
`;

// The bar colour of the browser and the installed app, per reading theme:
// each theme's page background, which the sticky top bar shows.
export const THEME_COLORS: Record<string, string> = {
  'light-gray': '#eef1f4',
  'semi-dark': '#1c2027',
  sepia: '#f0e3c6',
};
