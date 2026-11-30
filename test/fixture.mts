// A small file that the shared config has to type-check on every supported
// TypeScript: Node types, an ES module (`import.meta`) and the strict options.
import { readFileSync } from "node:fs";

const text: string = readFileSync(new URL(import.meta.url), "utf8");
const list: number[] = [1, 2, 3];
const first: number | undefined = list[0];

export const value: number = first ?? text.length;
