import { play } from "../lib/sounds.js";

const control = (e) => (e.target instanceof Element ? e.target.closest("button, a, summary") : null);

/** Enter and Space on a focused button or link press it, as everywhere else */
const pressesControl = (e) => (e.key === " " || e.key === "Enter") && Boolean(control(e));

/** After a mouse click the focus goes away from the button, or the next SPACE would press it again */
function blurAfterClick(signal) {
  document.addEventListener("click", (e) => {
    if (e.detail > 0) control(e)?.blur();
  }, { signal });
}

/**
 * Listens to the keys during an exercise. The handler only receives printable
 * characters (letters, numbers, space, punctuation).
 * Returns a function to stop listening (once the exercise is over).
 */
export function listenKeys(ctx, handle) {
  document.activeElement?.blur?.();
  const controller = new AbortController();
  ctx.signal.addEventListener("abort", () => controller.abort(), { once: true });
  blurAfterClick(controller.signal);
  document.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, dialog")) return;
    ctx.capsLock(e.getModifierState?.("CapsLock") ?? false);
    if (e.ctrlKey || e.metaKey || pressesControl(e)) return;
    if (e.key === " " || e.key === "Enter" || e.key === "'" || e.key === "/" || e.key === "Backspace") e.preventDefault();
    if (e.key.length !== 1) return;
    e.preventDefault();
    if (e.repeat) return;
    control(e)?.blur(); // back to typing: the next SPACE is a character
    handle(e);
  }, { signal: controller.signal });
  return () => controller.abort();
}

/** Waits for SPACE, ENTER or a click on the button (after a short debounce pause). */
export function waitContinue(ctx, button, wait = 350) {
  return new Promise((ok) => {
    const start = performance.now();
    const controller = new AbortController();
    const done = () => {
      if (performance.now() - start < wait) return;
      controller.abort();
      play("page");
      ok(true);
    };
    const signal = AbortSignal.any ? AbortSignal.any([controller.signal, ctx.signal]) : controller.signal;
    button?.addEventListener("click", done, { signal });
    blurAfterClick(signal);
    document.addEventListener("keydown", (e) => {
      if (pressesControl(e)) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, dialog")) return;
      ctx.capsLock(e.getModifierState?.("CapsLock") ?? false);
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) done();
      }
    }, { signal });
    ctx.signal.addEventListener("abort", () => ok(false), { once: true });
  });
}
