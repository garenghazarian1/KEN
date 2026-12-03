import { readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MESSAGE_PAIRS, messagesFor, pickMessages, SHELL_NAMESPACES } from "./messages";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(SRC, "..");

/** Every "a.b.c" leaf key with its string value. */
function leaves(value, prefix = "") {
  if (typeof value === "string") return [[prefix, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

/** Placeholder names in an ICU message, e.g. {branch}, {count, plural, ...}. */
function placeholders(text) {
  return [...new Set([...text.matchAll(/\{\s*([a-zA-Z_][\w]*)\s*[,}]/g)].map((m) => m[1]))].sort();
}

function messageFolders(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.name === "messages" && existsSync(path.join(full, "en.json"))) {
      found.push(path.relative(ROOT, full).split(path.sep).join("/"));
    }
    found.push(...messageFolders(full));
  }
  return found;
}

describe("message pairs", () => {
  it.each(MESSAGE_PAIRS.map((pair) => [pair.file, pair]))(
    "%s: en.json and ar.json have the same keys",
    (_file, pair) => {
      const en = new Map(leaves(pair.en));
      const ar = new Map(leaves(pair.ar));
      expect([...ar.keys()].sort()).toEqual([...en.keys()].sort());
    },
  );

  it.each(MESSAGE_PAIRS.map((pair) => [pair.file, pair]))(
    "%s: no empty text and the same placeholders in both languages",
    (_file, pair) => {
      const ar = new Map(leaves(pair.ar));
      for (const [key, enText] of leaves(pair.en)) {
        const arText = ar.get(key);
        expect(enText.trim(), `${key} (en)`).not.toBe("");
        expect(arText?.trim(), `${key} (ar)`).not.toBe("");
        expect(placeholders(arText), key).toEqual(placeholders(enText));
      }
    },
  );

  it("registers every messages folder in the app, each with an ar.json", () => {
    const onDisk = messageFolders(SRC).sort();
    const registered = MESSAGE_PAIRS.map((pair) => pair.file).sort();
    expect(registered).toEqual(onDisk);
    for (const folder of onDisk) {
      expect(existsSync(path.join(ROOT, folder, "ar.json")), folder).toBe(true);
    }
  });

  it("builds one message tree per locale and picks only the asked namespaces", () => {
    expect(Object.keys(messagesFor("ar")).sort()).toEqual(
      Object.keys(messagesFor("en")).sort(),
    );
    expect(messagesFor("xx")).toBe(messagesFor("en"));
    const picked = pickMessages(messagesFor("en"), SHELL_NAMESPACES);
    expect(Object.keys(picked)).toEqual(SHELL_NAMESPACES);
    expect(() => pickMessages(messagesFor("en"), ["Missing"])).toThrow(/Missing/);
  });
});
