"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

const LOREM_WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "ut", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "eu", "fugiat", "nulla", "pariatur", "excepteur",
  "sint", "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui",
  "officia", "deserunt", "mollit", "anim", "id", "est", "laborum",
];

function makeSentence(seedOffset: number, wordCount = 12): string {
  const words: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    words.push(LOREM_WORDS[(seedOffset + i) % LOREM_WORDS.length]);
  }
  const first = words[0];
  words[0] = first[0].toUpperCase() + first.slice(1);
  return words.join(" ") + ".";
}

export default function LoremIpsumGeneratorModule() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(3);
  const [startClassic, setStartClassic] = useState(true);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const safeCount = Math.min(50, Math.max(1, count));

    if (unit === "words") {
      const words: string[] = [];
      for (let i = 0; i < safeCount; i++) {
        words.push(LOREM_WORDS[i % LOREM_WORDS.length]);
      }
      if (startClassic && words.length >= 2) {
        words[0] = "Lorem";
        words[1] = "ipsum";
      }
      return words.join(" ");
    }

    if (unit === "sentences") {
      const list: string[] = [];
      for (let i = 0; i < safeCount; i++) {
        list.push(
          i === 0 && startClassic
            ? "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
            : makeSentence(i * 7, 11 + (i % 5))
        );
      }
      return list.join(" ");
    }

    const paras: string[] = [];
    for (let p = 0; p < safeCount; p++) {
      const sentences: string[] = [];
      for (let s = 0; s < 4; s++) {
        if (p === 0 && s === 0 && startClassic) {
          sentences.push(
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
          );
        } else {
          sentences.push(makeSentence((p * 17 + s * 7) % LOREM_WORDS.length, 10 + ((p + s) % 6)));
        }
      }
      paras.push(sentences.join(" "));
    }
    return paras.join("\n\n");
  }, [unit, count, startClassic]);

  async function handleCopy() {
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
            aria-label="Count"
            className="h-9 w-20 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-sm"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as "paragraphs" | "sentences" | "words")}
            aria-label="Unit"
            className="h-9 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={startClassic}
              onChange={(e) => setStartClassic(e.target.checked)}
            />
            <span>Start with &ldquo;Lorem ipsum...&rdquo;</span>
          </label>
        </div>

        <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Text"}
        </Button>
      </div>

      <textarea
        rows={10}
        readOnly
        value={output}
        aria-label="Generated Lorem Ipsum text"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed"
      />
    </div>
  );
}
