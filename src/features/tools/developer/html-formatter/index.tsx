"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

function formatHtml(raw: string, indentSize: number): string {
  const tokens = raw
    .replace(/>\s+</g, "><")
    .trim()
    .split(/(<[^>]+>)/g)
    .filter((t) => t.trim().length > 0);

  let depth = 0;
  const lines: string[] = [];
  const pad = " ".repeat(indentSize);

  for (const token of tokens) {
    const isTag = token.startsWith("<") && token.endsWith(">");
    if (!isTag) {
      lines.push(`${pad.repeat(depth)}${token.trim()}`);
      continue;
    }

    const isClosing = token.startsWith("</");
    const isCommentOrDoc = token.startsWith("<!") || token.startsWith("<?");
    const isSelfClosing = token.endsWith("/>");
    const tagName = token.replace(/^<\/?|\s.*|\/?>$/g, "").toLowerCase();

    if (isClosing) {
      depth = Math.max(0, depth - 1);
      lines.push(`${pad.repeat(depth)}${token}`);
    } else if (isCommentOrDoc || isSelfClosing || VOID_TAGS.has(tagName)) {
      lines.push(`${pad.repeat(depth)}${token}`);
    } else {
      lines.push(`${pad.repeat(depth)}${token}`);
      depth += 1;
    }
  }

  return lines.join("\n");
}

export default function HtmlFormatterModule() {
  const [input, setInput] = useState('<div class="card"><h2>Hello</h2><p>World</p></div>');
  const [output, setOutput] = useState("");
  const [indentSize, setIndentSize] = useState(2);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={indentSize}
          onChange={(e) => setIndentSize(Number(e.target.value))}
          aria-label="Indentation size"
          className="h-9 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-xs"
        >
          <option value={2}>2 Spaces</option>
          <option value={4}>4 Spaces</option>
        </select>
        <div className="flex gap-2">
          <Button type="button" size="sm" onClick={() => setOutput(formatHtml(input, indentSize))}>
            Format HTML
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() =>
              setOutput(
                input
                  .replace(/<!--[\s\S]*?-->/g, "")
                  .replace(/>\s+</g, "><")
                  .replace(/\s+/g, " ")
                  .trim()
              )
            }
          >
            Minify HTML
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={10}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          aria-label="HTML input"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={10}
          readOnly
          value={output}
          placeholder="Formatted HTML appears here..."
          aria-label="HTML output"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!output}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Output"}
        </Button>
      </div>
    </div>
  );
}
