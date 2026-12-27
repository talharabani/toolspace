"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Loader2, Sparkles, Wand2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

const COMMON_MISSPELLINGS: Record<string, string> = {
  expactetion: "expectation",
  expactation: "expectation",
  expectaion: "expectation",
  teh: "the",
  recieve: "receive",
  recieved: "received",
  seperate: "separate",
  seperated: "separated",
  definately: "definitely",
  definatly: "definitely",
  occured: "occurred",
  occurence: "occurrence",
  untill: "until",
  acheive: "achieve",
  acheived: "achieved",
  acommodate: "accommodate",
  accomodate: "accommodate",
  adress: "address",
  arguement: "argument",
  basicly: "basically",
  becuase: "because",
  beacuse: "because",
  beleive: "believe",
  calender: "calendar",
  cemetary: "cemetery",
  changable: "changeable",
  cheif: "chief",
  collegue: "colleague",
  comming: "coming",
  commited: "committed",
  concious: "conscious",
  curiousity: "curiosity",
  decieve: "deceive",
  embarass: "embarrass",
  enviroment: "environment",
  exagerate: "exaggerate",
  existance: "existence",
  experiance: "experience",
  familar: "familiar",
  finaly: "finally",
  foriegn: "foreign",
  freind: "friend",
  futher: "further",
  goverment: "government",
  grammer: "grammar",
  gratefull: "grateful",
  guage: "gauge",
  happend: "happened",
  harrass: "harass",
  heighth: "height",
  heirarchy: "hierarchy",
  humourous: "humorous",
  ignorence: "ignorance",
  imediately: "immediately",
  independant: "independent",
  intresting: "interesting",
  irresistable: "irresistible",
  knowlege: "knowledge",
  lenght: "length",
  liason: "liaison",
  libary: "library",
  lisence: "license",
  maintainance: "maintenance",
  manuever: "maneuver",
  medeval: "medieval",
  millenium: "millennium",
  miniscule: "minuscule",
  mispell: "misspell",
  neccessary: "necessary",
  necesary: "necessary",
  noticable: "noticeable",
  ocassion: "occasion",
  occassion: "occasion",
  persistant: "persistent",
  posession: "possession",
  prefered: "preferred",
  privelege: "privilege",
  priviledge: "privilege",
  profesional: "professional",
  pronounciation: "pronunciation",
  publicly: "publicly",
  realy: "really",
  reccomend: "recommend",
  recomend: "recommend",
  refered: "referred",
  religous: "religious",
  remeber: "remember",
  rythm: "rhythm",
  shedule: "schedule",
  sence: "sense",
  sincerly: "sincerely",
  speach: "speech",
  strenght: "strength",
  sucess: "success",
  suprise: "surprise",
  thier: "their",
  tommorow: "tomorrow",
  tomorow: "tomorrow",
  tounge: "tongue",
  truely: "truly",
  unfortunatly: "unfortunately",
  usefull: "useful",
  vacum: "vacuum",
  wierd: "weird",
  wellcome: "welcome",
  whitch: "which",
  wich: "which",
  writting: "writing",
};

interface SpellMatch {
  word: string;
  suggestion: string;
  explanation?: string;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractWordDiffs(original: string, corrected: string): SpellMatch[] {
  const origWords = original.match(/\b[a-zA-Z']+\b/g) ?? [];
  const corrWords = corrected.match(/\b[a-zA-Z']+\b/g) ?? [];
  if (origWords.length === 0 || origWords.length !== corrWords.length) return [];

  const diffs: SpellMatch[] = [];
  for (let i = 0; i < origWords.length; i += 1) {
    if (origWords[i] !== corrWords[i]) {
      diffs.push({ word: origWords[i], suggestion: corrWords[i] });
    }
  }
  return diffs;
}

export default function SpellCheckerModule() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [aiMatches, setAiMatches] = useState<SpellMatch[]>([]);
  const [aiCorrectedText, setAiCorrectedText] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkedText, setCheckedText] = useState<string>("");
  const [checkError, setCheckError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const localMatches = useMemo<SpellMatch[]>(() => {
    const found = new Map<string, string>();
    const words = text.match(/\b[a-zA-Z]+\b/g) ?? [];
    for (const w of words) {
      const lower = w.toLowerCase();
      const fix = COMMON_MISSPELLINGS[lower];
      if (fix && fix !== lower) {
        found.set(w, w[0] === w[0].toUpperCase() ? fix[0].toUpperCase() + fix.slice(1) : fix);
      }
    }
    return Array.from(found.entries()).map(([word, suggestion]) => ({
      word,
      suggestion,
    }));
  }, [text]);

  const runAiCheck = useCallback(async (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) {
      setAiMatches([]);
      setAiCorrectedText(null);
      setCheckedText("");
      setCheckError(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setChecking(true);
    setCheckError(null);

    try {
      const res = await fetch("/api/tools/groq-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grammar",
          text: input,
          mode: "standard",
        }),
        signal: controller.signal,
      });

      const data = (await res.json()) as {
        correctedText?: string;
        issues?: Array<{
          title?: string;
          original?: string;
          suggestion?: string;
          explanation?: string;
        }>;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || "Unable to run deep spell check.");
      }

      const parsed: SpellMatch[] = [];
      const seen = new Set<string>();

      for (const issue of data.issues ?? []) {
        const orig = issue.original?.trim();
        const sugg = issue.suggestion?.trim();
        if (orig && sugg && orig !== sugg && !seen.has(orig.toLowerCase())) {
          seen.add(orig.toLowerCase());
          parsed.push({
            word: orig,
            suggestion: sugg,
            explanation: issue.explanation?.trim(),
          });
        }
      }

      if (data.correctedText && data.correctedText.trim() !== trimmed) {
        for (const diff of extractWordDiffs(input, data.correctedText)) {
          if (!seen.has(diff.word.toLowerCase())) {
            seen.add(diff.word.toLowerCase());
            parsed.push(diff);
          }
        }
      }

      setAiMatches(parsed);
      setAiCorrectedText(data.correctedText ?? null);
      setCheckedText(input);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setCheckError(err instanceof Error ? err.message : "Deep spell check failed.");
    } finally {
      if (abortRef.current === controller) {
        setChecking(false);
      }
    }
  }, []);

  useEffect(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      abortRef.current?.abort();
      setAiMatches([]);
      setAiCorrectedText(null);
      setCheckedText("");
      setCheckError(null);
      setChecking(false);
      return;
    }

    if (text === checkedText) return;

    const timer = setTimeout(() => {
      void runAiCheck(text);
    }, 650);

    return () => clearTimeout(timer);
  }, [text, checkedText, runAiCheck]);

  const matches = useMemo<SpellMatch[]>(() => {
    const merged = new Map<string, SpellMatch>();
    for (const m of localMatches) {
      merged.set(m.word.toLowerCase(), m);
    }
    if (text === checkedText) {
      for (const m of aiMatches) {
        const key = m.word.toLowerCase();
        if (!merged.has(key)) {
          merged.set(key, m);
        }
      }
    }
    return Array.from(merged.values());
  }, [localMatches, aiMatches, text, checkedText]);

  function fixWord(wrong: string, right: string) {
    const regex = new RegExp(`\\b${escapeRegExp(wrong)}\\b`, "g");
    setText((t) => t.replace(regex, right));
  }

  function fixAll() {
    if (text === checkedText && aiCorrectedText && aiCorrectedText.trim() !== text.trim()) {
      setText(aiCorrectedText);
      return;
    }
    let updated = text;
    for (const m of matches) {
      updated = updated.replace(new RegExp(`\\b${escapeRegExp(m.word)}\\b`, "g"), m.suggestion);
    }
    setText(updated);
  }

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const isUpToDate = text.trim().length > 0 && text === checkedText;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type any English text to check spelling..."
        aria-label="Text to spell check"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {!text.trim()
            ? "Enter text above to scan"
            : checking
              ? "Checking spelling..."
              : `${matches.length} spelling issue(s) found`}
        </span>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void runAiCheck(text)}
            disabled={!text.trim() || checking}
          >
            {checking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {checking ? "Checking..." : "Check Spelling"}
          </Button>
          {matches.length > 0 && (
            <Button type="button" size="sm" onClick={fixAll}>
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Fix All ({matches.length})
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!text}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>

      {checkError && matches.length === 0 && (
        <Alert variant="warning">{checkError}</Alert>
      )}

      {isUpToDate && !checking && !checkError && matches.length === 0 && (
        <Alert variant="success">No spelling issues found.</Alert>
      )}

      {matches.length > 0 && (
        <ul className="space-y-2">
          {matches.map((m) => (
            <li
              key={m.word}
              className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            >
              <div className="space-y-0.5">
                <div>
                  <span className="line-through text-[var(--status-error)]">{m.word}</span>
                  {" → "}
                  <strong className="text-[var(--accent-primary)]">{m.suggestion}</strong>
                </div>
                {m.explanation && (
                  <p className="text-xs text-[var(--text-secondary)]">{m.explanation}</p>
                )}
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => fixWord(m.word, m.suggestion)}
              >
                Replace
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
