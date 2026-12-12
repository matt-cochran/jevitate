import { readFile } from "node:fs/promises";
import { AxEventSchema } from "@jevitate/journey";

export async function readSavedAxInput(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, "utf8")) as unknown;
}

export function parseSavedAxEvents(input: unknown) {
  return AxEventSchema.array().safeParse(input);
}
