/**
 * A stopwatch in milliseconds that stands still while the page is hidden:
 * whoever changes tab finds the game where they left it.
 */
export function gameClock(signal) {
  const start = performance.now();
  let away = 0;
  let hiddenSince = document.hidden ? start : null;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      hiddenSince ??= performance.now();
    } else if (hiddenSince !== null) {
      away += performance.now() - hiddenSince;
      hiddenSince = null;
    }
  }, { signal });
  return () => (hiddenSince ?? performance.now()) - start - away;
}
