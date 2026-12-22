// Confetti shower on a <canvas>
const COLORS = ["--yellow", "--pink", "--blue", "--green", "--orange", "--purple"];

export function confetti({ count = 140, duration = 3200 } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  // If there is a modal dialog or something in fullscreen, the confetti go on top of it
  (document.querySelector("dialog[open]") ?? document.fullscreenElement ?? document.body).append(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const style = getComputedStyle(document.documentElement);
  const colors = COLORS.map((c) => style.getPropertyValue(c).trim());

  function resize() {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }
  resize();
  addEventListener("resize", resize);

  const pieces = Array.from({ length: count }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * innerWidth * 0.3,
    y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 16,
    vy: -Math.random() * 16 - 6,
    spin: Math.random() * Math.PI,
    vSpin: (Math.random() - 0.5) * 0.4,
    w: 8 + Math.random() * 8,
    h: 5 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    shape: Math.random() < 0.3 ? "circle" : "rect",
  }));

  const start = performance.now();
  let last = start;
  function frame(now) {
    const t = now - start;
    // How many 60 Hz frames have passed: same speed on every screen
    const step = Math.min(Math.max(0, now - last), 100) / (1000 / 60);
    last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - duration + 800) / 800);
    for (const p of pieces) {
      p.vy += 0.45 * step;
      p.vx *= 0.99 ** step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.spin += p.vSpin * step;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin);
      ctx.fillStyle = p.color;
      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.h * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.scale(1, Math.cos(p.spin * 3));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    if (t < duration) {
      requestAnimationFrame(frame);
    } else {
      removeEventListener("resize", resize);
      canvas.remove();
    }
  }
  requestAnimationFrame(frame);
}
