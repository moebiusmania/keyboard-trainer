import { pause } from "../../lib/text.js";
import { play } from "../../lib/sounds.js";
import { gameClock } from "../clock.js";
import { listenKeys } from "../input.js";
import { countdown, END_PAUSE, formatTime } from "./countdown.js";
import { textToCells } from "./type.js";

/** Against the clock: as many words as possible before the stopwatch runs out. */
export async function stopwatch(step, ctx) {
  const words = step.words.map(String);
  const duration = step.duration ?? 60;
  const sequence = [];
  for (let k = 0; k < 120; k++) {
    let w;
    do w = words[Math.floor(Math.random() * words.length)];
    while (w === sequence.at(-1));
    sequence.push(w);
  }
  const text = [...sequence.join(" ")];

  ctx.area.innerHTML = `
    <div class="exercise exercise-stopwatch">
      <div class="tape"><p class="to-type tape-text">${textToCells(text.join(""))}</p></div>
    </div>`;
  const tape = ctx.area.querySelector(".tape");
  const line = ctx.area.querySelector(".tape-text");
  const cells = [...line.querySelectorAll(".char")];
  ctx.hud.show(["time"]);
  ctx.hud.set("time", formatTime(duration));

  let i = 0;
  // Measured once and not at every key, which would compute the layout each time
  let positions = [];
  let margin = 0;
  const scroll = () => {
    cells[i - 1]?.classList.remove("current");
    cells[i].classList.add("current");
    line.style.translate = `${-Math.max(0, positions[i] - margin)}px 0`;
  };
  const measure = () => {
    positions = cells.map((c) => c.offsetLeft);
    margin = tape.clientWidth * 0.3;
    if (i < cells.length) scroll();
  };
  measure();
  addEventListener("resize", measure, { signal: ctx.signal });

  if (!(await countdown(ctx, ctx.texts.stopwatch_ready))) return { correct: 0, errors: 0, time: 0 };

  measure(); // by now the fonts have arrived
  return new Promise((end) => {
    const elapsed = gameClock(ctx.signal);
    let correct = 0;
    let errors = 0;
    let wordsDone = 0;
    let finished = false;

    const finish = async () => {
      if (finished) return;
      finished = true;
      ctx.keyboard.clear();
      ctx.react(ctx.texts.time_up, "oh");
      await pause(END_PAUSE, ctx.signal);
      stop();
      end({ correct, errors, time: duration * 1000, words: wordsDone });
    };
    ctx.signal.addEventListener("abort", () => {
      finished = true;
      end({ correct, errors, time: 0 });
    }, { once: true });

    let shown;
    const clock = () => {
      if (finished) return;
      const left = duration - elapsed() / 1000;
      const text = formatTime(left);
      if (text !== shown) ctx.hud.set("time", text, left <= 10 ? "down" : null);
      shown = text;
      if (left <= 0) finish();
      else setTimeout(clock, 250);
    };
    clock();

    const stop = listenKeys(ctx, (e) => {
      if (finished) return;
      if (e.key === text[i]) {
        cells[i].classList.add("done");
        cells[i].classList.remove("wrong");
        if (text[i] === " ") {
          wordsDone++;
          ctx.score.bonus(15);
          play("word");
        } else {
          play("tic");
        }
        i++;
        correct++;
        ctx.score.correct();
        ctx.keyboard.pressed(e, true);
        ctx.keyboard.clear();
        if (i >= text.length) return finish();
        scroll();
      } else {
        errors++;
        ctx.score.wrong();
        ctx.keyboard.pressed(e, false);
        ctx.keyboard.highlight(text[i]);
        const c = cells[i];
        c.classList.remove("wrong");
        void c.offsetWidth;
        c.classList.add("wrong");
        play("error");
      }
    });
  });
}
