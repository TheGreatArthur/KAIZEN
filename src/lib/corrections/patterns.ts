/**
 * Answer patterns used by the content authors:
 * - `(…)`   optional part           「(わたしは)がくせいです」
 * - `[a|b]` alternatives            「[しち|なな]じ」
 * - `*`     any non-empty text      「わたしは*です」 (personal answers)
 * Groups can be nested. Expansion is deterministic and capped to stay cheap.
 */

type Node = { kind: "text"; value: string } | { kind: "opt"; body: Node[] } | { kind: "alt"; options: Node[][] };

const MAX_VARIANTS = 256;

function parse(src: string): Node[] {
  let i = 0;

  function sequence(stop: string[]): Node[] {
    const nodes: Node[] = [];
    let text = "";
    const flush = () => {
      if (text) nodes.push({ kind: "text", value: text });
      text = "";
    };
    while (i < src.length && !stop.includes(src[i])) {
      const c = src[i];
      if (c === "(") {
        flush();
        i++;
        const body = sequence([")"]);
        i++; // ")"
        nodes.push({ kind: "opt", body });
      } else if (c === "[") {
        flush();
        i++;
        const options: Node[][] = [sequence(["|", "]"])];
        while (src[i] === "|") {
          i++;
          options.push(sequence(["|", "]"]));
        }
        i++; // "]"
        nodes.push({ kind: "alt", options });
      } else {
        text += c;
        i++;
      }
    }
    flush();
    return nodes;
  }

  return sequence([]);
}

function expandNodes(nodes: Node[], includeOptional: boolean): string[] {
  let acc = [""];
  for (const node of nodes) {
    let parts: string[];
    if (node.kind === "text") parts = [node.value];
    else if (node.kind === "opt") {
      const inner = expandNodes(node.body, includeOptional);
      parts = includeOptional ? [...inner, ""] : ["", ...inner];
    } else parts = node.options.flatMap((o) => expandNodes(o, includeOptional));
    acc = acc.flatMap((a) => parts.map((p) => a + p)).slice(0, MAX_VARIANTS);
  }
  return acc;
}

/** Every concrete answer described by a pattern. The first one includes all optional parts. */
export function expandPattern(pattern: string): string[] {
  return [...new Set(expandNodes(parse(pattern), true))];
}

/** Canonical display form of a pattern: first alternative, optional parts included. */
export function canonicalAnswer(pattern: string): string {
  return expandPattern(pattern)[0] ?? pattern;
}

/** Readable form for the correction panel: 「(わたしは)がくせいです」 stays as written but `*` becomes « … ». */
export function displayPattern(pattern: string): string {
  return pattern.replaceAll("*", "…");
}
