/**
 * SVG initialization (browser only).
 * Loaded via index.html or dynamically in base-browser-init for features that need it.
 */

(() => {
  if (typeof window === 'undefined') return;
  // Any global SVG setup can go here.
  window.svgReady = true;
})();

export default {};
