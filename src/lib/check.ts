// Checks the exercises of lessons and levels while the site is generated: a mistake in a
// Markdown file stops the build with a message (in Italian, for the teachers who write
// them), instead of showing up as "undefined" in front of a child.
import { howToType } from "../scripts/lib/keyboard.js";
import type { Data } from "./site.ts";

/** For each type of exercise, the field with what has to be typed or said */
const REQUIRED: Record<string, string> = {
  talk: "text",
  type: "text",
  balloons: "letters",
  rain: "words",
  stopwatch: "words",
};

const NUMBERS = ["count", "duration", "interval", "lives", "speed"];

export function checkSteps(lesson: Data): void {
  const fail = (message: string): never => {
    throw new Error(`${lesson.sourcePath}: ${message}`);
  };

  if (!Array.isArray(lesson.steps) || !lesson.steps.length) fail("mancano gli esercizi (steps)");

  lesson.steps.forEach((step: Data, i: number) => {
    const where = `esercizio ${i + 1}`;
    const field = REQUIRED[step?.type];
    if (!field) fail(`${where}: tipo "${step?.type}" sconosciuto (${Object.keys(REQUIRED).join(", ")})`);

    const value = step[field];
    const list = field === "words";
    if (list ? !Array.isArray(value) || !value.length : value == null || value === "") {
      fail(`${where} (${step.type}): manca "${field}"`);
    }

    const typed = step.type === "talk" ? String(step.show ?? "") : list ? value.join("") : String(value);
    for (const char of typed) {
      if (!howToType(char).keys.length) fail(`${where} (${step.type}): il carattere "${char}" non è sulla tastiera italiana`);
    }

    for (const name of NUMBERS) {
      if (step[name] != null && !(step[name] > 0)) fail(`${where} (${step.type}): "${name}" deve essere un numero maggiore di zero`);
    }
  });
}
