import { expect, test } from "bun:test";
import { checkSteps } from "../src/lib/check.ts";

const check = (...steps: unknown[]) => () => checkSteps({ sourcePath: "prova.md", steps });

test("accepts the exercises described in the README", () => {
  expect(check(
    { type: "talk", text: "Ciao", show: "jklò" },
    { type: "type", text: "Oggi è lunedì, c'è il sole!" },
    { type: "type", text: 123 },
    { type: "balloons", letters: "asdf", count: 14 },
    { type: "rain", words: ["sole", "mare"], speed: 1.5 },
    { type: "stopwatch", words: ["sole"], duration: 60 },
  )).not.toThrow();
});

test("stops on mistakes, naming the file and the exercise", () => {
  expect(check()).toThrow("prova.md: mancano gli esercizi");
  expect(check({ type: "talk", text: "a" }, { type: "type" })).toThrow('prova.md: esercizio 2 (type): manca "text"');
  expect(check({ type: "rain", words: "sole" })).toThrow('manca "words"');
  expect(check({ type: "ballons", letters: "a" })).toThrow('tipo "ballons" sconosciuto');
  expect(check({ type: "type", text: "c’è" })).toThrow('il carattere "’"');
  expect(check({ type: "balloons", letters: "a", count: 0 })).toThrow('"count"');
});
