"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Wand2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

const COMMON_MISSPELLINGS: Record<string, string> = {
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
}

export default function SpellCheckerModule() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const matches = useMemo<SpellMatch[]>(() => {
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

  function fixWord(wrong: string, right: string) {
    const regex = new RegExp(`\\b${wrong}\\b`, "g");
    setText((t) => t.replace(regex, right));
  }

  function fixAll() {
    let updated = text;
    for (const m of matches) {
      updated = updated.replace(new RegExp(`\\b${m.word}\\b`, "g"), m.suggestion);
    }
    setText(updated);
  }

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type text to check for common misspellings..."
        aria-label="Text to spell check"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {text.trim()
            ? `${matches.length} spelling issue(s) found`
            : "Enter text above to scan"}
        </span>
        <div className="flex gap-2">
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

      {text.trim() && matches.length === 0 && (
        <Alert variant="success">No common misspellings found.</Alert>
      )}

      {matches.length > 0 && (
        <ul className="space-y-2">
          {matches.map((m) => (
            <li
              key={m.word}
              className="flex items-center justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm"
            >
              <span>
                <span className="line-through text-[var(--status-error)]">{m.word}</span>
                {" → "}
                <strong className="text-[var(--accent-primary)]">{m.suggestion}</strong>
              </span>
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
