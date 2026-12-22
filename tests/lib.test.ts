import { afterEach, expect, test } from "bun:test";
import { howToType } from "../src/scripts/lib/keyboard.js";
import { load, remove, save } from "../src/scripts/lib/storage.js";
import { esc, fill, inline } from "../src/scripts/lib/text.js";
import { maxFor, multiplier, Score } from "../src/scripts/trainer/score.js";

test("texts are escaped before becoming HTML", () => {
  expect(esc(`<img src="x" onerror='a'>&`)).toBe("&lt;img src=&quot;x&quot; onerror=&#39;a&#39;&gt;&amp;");
  expect(inline("**a** *b* <i>")).toBe("<strong>a</strong> <em>b</em> &lt;i&gt;");
  expect(fill("{n} su {total}{x}", { n: 1, total: 2 })).toBe("1 su 2");
});

test("Shift is on the side opposite to the letter", () => {
  expect(howToType("a")).toEqual({ keys: ["a"], fingers: ["l5"] });
  expect(howToType("A").keys).toEqual(["ShiftRight", "a"]);
  expect(howToType("L").keys).toEqual(["ShiftLeft", "l"]);
  expect(howToType("’").keys).toEqual([]);
});

test("the multiplier grows with the combo and a mistake resets it", () => {
  expect([0, 9, 10, 30, 99].map(multiplier)).toEqual([1, 1, 2, 4, 4]);
  const score = new Score(null);
  for (let i = 0; i < 12; i++) score.correct();
  expect(score.points).toBe(maxFor(12));
  score.wrong();
  expect(score.combo).toBe(0);
  expect(score.accuracy).toBe(92);
});

const original = globalThis.localStorage;
const fakeStorage = (value: unknown) => Object.defineProperty(globalThis, "localStorage", { configurable: true, value });
afterEach(() => fakeStorage(original));

test("what cannot be saved is kept in memory", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  fakeStorage({ getItem: blocked, setItem: blocked, removeItem: blocked });
  expect(load("name", "")).toBe("");
  save("name", "Zoe");
  expect(load("name", "")).toBe("Zoe");
  remove("name");
  expect(load("name", "")).toBe("");
});
