// jsdom has no matchMedia, which Reanimated reads on load to check for reduced motion.
window.matchMedia ??= (query) => ({
  matches: false, media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
});
