/**
 * jQuery initialization (browser only).
 * Loaded via index.html or dynamically in base-browser-init for features that need it.
 */

(() => {
  if (typeof window === 'undefined') return;
  // jQuery is expected to be available globally (loaded via script tag in index.html)
  // Any global jQuery setup can go here.
  window.jQueryReady = true;
})();

export default {};
