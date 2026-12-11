import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MODULES } from "@/content";
import { HIRAGANA, KATAKANA } from "@/content/kana";
import { buildManifest, checkIntegrity, patternSyntaxError } from "@/lib/validation/integrity";

const MANIFEST_PATH = join(process.cwd(), "src/content/source-manifest.json");

describe("content integrity", () => {
  it("has no integrity issue", () => {
    const issues = checkIntegrity(MODULES, new Set([...HIRAGANA, ...KATAKANA].map((c) => c.id)));
    expect(issues.map((i) => `${i.code} ${i.id}: ${i.message}`)).toEqual([]);
  });

  it("references existing illustration files", () => {
    const srcs = new Set<string>();
    for (const m of MODULES) {
      for (const s of m.lesson.sections) if (s.kind === "illustration") srcs.add(s.illustration.src);
      for (const e of m.exercises) if (e.illustration) srcs.add(e.illustration.src);
    }
    const missing = [...srcs].filter((src) => !existsSync(join(process.cwd(), "public", src)));
    expect(missing).toEqual([]);
  });

  it("keeps lessons in PDF order", () => {
    const orders = MODULES.map((m) => m.lesson.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    expect(new Set(orders).size).toBe(orders.length);
  });

  it("source manifest is up to date (WRITE_MANIFEST=1 to regenerate)", () => {
    const manifest = JSON.stringify(buildManifest(MODULES), null, 2) + "\n";
    if (process.env.WRITE_MANIFEST === "1") writeFileSync(MANIFEST_PATH, manifest);
    expect(readFileSync(MANIFEST_PATH, "utf8")).toBe(manifest);
  });
});

describe("patternSyntaxError", () => {
  it("accepts valid patterns", () => {
    expect(patternSyntaxError("(わたしは)[しち|なな]じ")).toBeNull();
    expect(patternSyntaxError("[a|(b)c]")).toBeNull();
  });
  it("rejects | outside brackets and unbalanced groups", () => {
    expect(patternSyntaxError("(a|b)")).not.toBeNull();
    expect(patternSyntaxError("a|b")).not.toBeNull();
    expect(patternSyntaxError("[a|b")).not.toBeNull();
    expect(patternSyntaxError("(a]")).not.toBeNull();
  });
});
