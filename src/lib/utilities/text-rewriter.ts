export type HumanizeTone = "natural" | "conversational" | "academic" | "concise";
export type ParaphraseMode = "standard" | "fluency" | "formal" | "simple" | "concise";

const AI_PHRASE_REPLACEMENTS: [RegExp, Record<HumanizeTone, string>][] = [
  [
    /\bIn today's fast-paced world,?\s*/gi,
    {
      natural: "Today, ",
      conversational: "These days, ",
      academic: "In contemporary practice, ",
      concise: "",
    },
  ],
  [
    /\bIt is important to note that\s*/gi,
    {
      natural: "Notably, ",
      conversational: "Keep in mind that ",
      academic: "Note that ",
      concise: "",
    },
  ],
  [
    /\bIn conclusion,?\s*/gi,
    {
      natural: "Overall, ",
      conversational: "To wrap up, ",
      academic: "In summary, ",
      concise: "Overall, ",
    },
  ],
  [
    /\bdelve into\b/gi,
    { natural: "explore", conversational: "look closely at", academic: "examine", concise: "examine" },
  ],
  [
    /\bleverage\b/gi,
    { natural: "use", conversational: "use", academic: "apply", concise: "use" },
  ],
  [
    /\butilize\b/gi,
    { natural: "use", conversational: "use", academic: "use", concise: "use" },
  ],
  [
    /\bfacilitate\b/gi,
    { natural: "support", conversational: "help with", academic: "enable", concise: "help" },
  ],
  [
    /\bmoreover,?\s*/gi,
    { natural: "Also, ", conversational: "Plus, ", academic: "Additionally, ", concise: "Also, " },
  ],
  [
    /\bfurthermore,?\s*/gi,
    { natural: "In addition, ", conversational: "On top of that, ", academic: "Additionally, ", concise: "Also, " },
  ],
  [
    /\ba testament to\b/gi,
    { natural: "a clear sign of", conversational: "proof of", academic: "evidence of", concise: "evidence of" },
  ],
  [
    /\btapestry of\b/gi,
    { natural: "mix of", conversational: "mix of", academic: "range of", concise: "mix of" },
  ],
];

const PHRASE_PARAPHRASES: [RegExp, Record<ParaphraseMode, string>][] = [
  [
    /\bin order to\b/gi,
    { standard: "so as to", fluency: "to", formal: "in an effort to", simple: "to", concise: "to" },
  ],
  [
    /\bdue to the fact that\b/gi,
    { standard: "since", fluency: "because", formal: "owing to the fact that", simple: "because", concise: "because" },
  ],
  [
    /\ba lot of\b/gi,
    { standard: "many", fluency: "plenty of", formal: "numerous", simple: "many", concise: "many" },
  ],
  [
    /\bas well as\b/gi,
    { standard: "along with", fluency: "and also", formal: "in addition to", simple: "and", concise: "and" },
  ],
  [
    /\bfor example\b/gi,
    { standard: "for instance", fluency: "such as", formal: "by way of illustration", simple: "like", concise: "e.g." },
  ],
  [
    /\bon the other hand\b/gi,
    { standard: "conversely", fluency: "at the same time", formal: "by contrast", simple: "but", concise: "conversely" },
  ],
  [
    /\bin addition\b/gi,
    { standard: "furthermore", fluency: "plus", formal: "moreover", simple: "also", concise: "also" },
  ],
  [
    /\bas a result\b/gi,
    { standard: "consequently", fluency: "so", formal: "accordingly", simple: "so", concise: "thus" },
  ],
  [
    /\bwith the help of\b/gi,
    { standard: "using", fluency: "thanks to", formal: "by means of", simple: "using", concise: "using" },
  ],
  [
    /\bat the same time\b/gi,
    { standard: "meanwhile", fluency: "simultaneously", formal: "concurrently", simple: "meanwhile", concise: "while" },
  ],
];

const WORD_PARAPHRASES: Record<string, Record<ParaphraseMode, string>> = {
  important: { standard: "significant", fluency: "key", formal: "essential", simple: "major", concise: "key" },
  however: { standard: "nevertheless", fluency: "even so", formal: "nonetheless", simple: "but", concise: "yet" },
  therefore: { standard: "consequently", fluency: "so", formal: "accordingly", simple: "so", concise: "thus" },
  improve: { standard: "enhance", fluency: "make better", formal: "strengthen", simple: "boost", concise: "refine" },
  improved: { standard: "enhanced", fluency: "made better", formal: "strengthened", simple: "boosted", concise: "refined" },
  create: { standard: "build", fluency: "put together", formal: "develop", simple: "make", concise: "build" },
  created: { standard: "built", fluency: "put together", formal: "developed", simple: "made", concise: "built" },
  provide: { standard: "offer", fluency: "give", formal: "supply", simple: "give", concise: "offer" },
  provides: { standard: "offers", fluency: "gives", formal: "supplies", simple: "gives", concise: "offers" },
  numerous: { standard: "many", fluency: "plenty of", formal: "several", simple: "many", concise: "many" },
  many: { standard: "numerous", fluency: "plenty of", formal: "several", simple: "lots of", concise: "many" },
  assist: { standard: "help", fluency: "support", formal: "aid", simple: "help", concise: "help" },
  help: { standard: "assist", fluency: "support", formal: "aid", simple: "aid", concise: "help" },
  helps: { standard: "assists", fluency: "supports", formal: "aids", simple: "aids", concise: "helps" },
  demonstrate: { standard: "show", fluency: "make clear", formal: "illustrate", simple: "show", concise: "show" },
  show: { standard: "demonstrate", fluency: "reveal", formal: "illustrate", simple: "display", concise: "show" },
  shows: { standard: "demonstrates", fluency: "reveals", formal: "illustrates", simple: "displays", concise: "shows" },
  quickly: { standard: "rapidly", fluency: "fast", formal: "promptly", simple: "fast", concise: "fast" },
  fast: { standard: "quick", fluency: "speedy", formal: "rapid", simple: "quick", concise: "fast" },
  easy: { standard: "simple", fluency: "straightforward", formal: "effortless", simple: "simple", concise: "easy" },
  hard: { standard: "challenging", fluency: "tough", formal: "demanding", simple: "tough", concise: "hard" },
  difficult: { standard: "challenging", fluency: "tricky", formal: "arduous", simple: "hard", concise: "hard" },
  good: { standard: "solid", fluency: "great", formal: "effective", simple: "nice", concise: "good" },
  great: { standard: "excellent", fluency: "wonderful", formal: "remarkable", simple: "good", concise: "strong" },
  bad: { standard: "poor", fluency: "weak", formal: "unfavorable", simple: "poor", concise: "poor" },
  big: { standard: "large", fluency: "major", formal: "substantial", simple: "huge", concise: "major" },
  small: { standard: "compact", fluency: "little", formal: "minor", simple: "tiny", concise: "small" },
  use: { standard: "apply", fluency: "work with", formal: "employ", simple: "use", concise: "use" },
  using: { standard: "applying", fluency: "working with", formal: "employing", simple: "with", concise: "via" },
  make: { standard: "produce", fluency: "build", formal: "construct", simple: "create", concise: "make" },
  makes: { standard: "produces", fluency: "builds", formal: "constructs", simple: "creates", concise: "makes" },
  need: { standard: "require", fluency: "want", formal: "necessitate", simple: "need", concise: "need" },
  needs: { standard: "requires", fluency: "calls for", formal: "necessitates", simple: "needs", concise: "needs" },
  start: { standard: "begin", fluency: "kick off", formal: "commence", simple: "begin", concise: "start" },
  started: { standard: "began", fluency: "kicked off", formal: "commenced", simple: "began", concise: "started" },
  stop: { standard: "halt", fluency: "end", formal: "cease", simple: "end", concise: "stop" },
  change: { standard: "modify", fluency: "adjust", formal: "alter", simple: "switch", concise: "edit" },
  changes: { standard: "modifies", fluency: "adjusts", formal: "alters", simple: "switches", concise: "edits" },
  think: { standard: "believe", fluency: "feel", formal: "consider", simple: "guess", concise: "think" },
  understand: { standard: "grasp", fluency: "follow", formal: "comprehend", simple: "get", concise: "know" },
  different: { standard: "distinct", fluency: "varied", formal: "diverse", simple: "other", concise: "distinct" },
  same: { standard: "identical", fluency: "matching", formal: "equivalent", simple: "alike", concise: "same" },
  very: { standard: "highly", fluency: "really", formal: "exceedingly", simple: "super", concise: "" },
  really: { standard: "truly", fluency: "genuinely", formal: "certainly", simple: "very", concise: "" },
  always: { standard: "consistently", fluency: "every time", formal: "invariably", simple: "always", concise: "always" },
  usually: { standard: "typically", fluency: "most of the time", formal: "ordinarily", simple: "mostly", concise: "usually" },
  often: { standard: "frequently", fluency: "regularly", formal: "repeatedly", simple: "often", concise: "often" },
  because: { standard: "since", fluency: "as", formal: "given that", simple: "since", concise: "as" },
  also: { standard: "additionally", fluency: "too", formal: "furthermore", simple: "too", concise: "also" },
  problem: { standard: "issue", fluency: "challenge", formal: "concern", simple: "trouble", concise: "issue" },
  problems: { standard: "issues", fluency: "challenges", formal: "concerns", simple: "troubles", concise: "issues" },
  solution: { standard: "approach", fluency: "fix", formal: "resolution", simple: "answer", concise: "fix" },
  result: { standard: "outcome", fluency: "effect", formal: "consequence", simple: "result", concise: "result" },
  results: { standard: "outcomes", fluency: "effects", formal: "consequences", simple: "results", concise: "results" },
  people: { standard: "individuals", fluency: "folks", formal: "persons", simple: "people", concise: "users" },
  work: { standard: "operate", fluency: "function", formal: "perform", simple: "run", concise: "work" },
  works: { standard: "operates", fluency: "functions", formal: "performs", simple: "runs", concise: "works" },
  write: { standard: "draft", fluency: "put together", formal: "compose", simple: "write", concise: "write" },
  written: { standard: "drafted", fluency: "composed", formal: "authored", simple: "written", concise: "drafted" },
  read: { standard: "review", fluency: "look over", formal: "examine", simple: "read", concise: "read" },
  clear: { standard: "plain", fluency: "easy to follow", formal: "transparent", simple: "clear", concise: "clear" },
  modern: { standard: "contemporary", fluency: "today's", formal: "current", simple: "new", concise: "modern" },
  effective: { standard: "successful", fluency: "useful", formal: "productive", simple: "helpful", concise: "useful" },
  useful: { standard: "helpful", fluency: "handy", formal: "beneficial", simple: "helpful", concise: "useful" },
  free: { standard: "no-cost", fluency: "complimentary", formal: "gratis", simple: "free", concise: "free" },
  online: { standard: "web-based", fluency: "on the web", formal: "digital", simple: "online", concise: "web" },
  tool: { standard: "utility", fluency: "app", formal: "instrument", simple: "tool", concise: "tool" },
  tools: { standard: "utilities", fluency: "apps", formal: "instruments", simple: "tools", concise: "tools" },
  text: { standard: "content", fluency: "writing", formal: "passage", simple: "words", concise: "text" },
  sentence: { standard: "line", fluency: "phrase", formal: "statement", simple: "sentence", concise: "line" },
  sentences: { standard: "lines", fluency: "phrases", formal: "statements", simple: "sentences", concise: "lines" },
  keep: { standard: "retain", fluency: "hold onto", formal: "preserve", simple: "keep", concise: "keep" },
  find: { standard: "locate", fluency: "discover", formal: "identify", simple: "spot", concise: "find" },
  get: { standard: "obtain", fluency: "receive", formal: "acquire", simple: "get", concise: "get" },
  give: { standard: "offer", fluency: "share", formal: "provide", simple: "give", concise: "give" },
};

function preserveCase(source: string, replacement: string): string {
  if (!replacement) return "";
  if (source[0] && source[0] === source[0].toUpperCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function restructureSentences(text: string, mode: ParaphraseMode): string {
  // Flip "Because X, Y." -> "Y because X." and "Although X, Y." -> "Y, even though X."
  return text
    .replace(/\bBecause ([^,.]+),\s+([^.?!]+)([.?!])/g, (_, cause: string, effect: string, punct: string) => {
      const first = effect.trim();
      const capFirst = first[0] ? first[0].toUpperCase() + first.slice(1) : first;
      const connector = mode === "formal" ? "given that" : "since";
      return `${capFirst} ${connector} ${cause.trim().toLowerCase()}${punct}`;
    })
    .replace(/\bAlthough ([^,.]+),\s+([^.?!]+)([.?!])/g, (_, cond: string, main: string, punct: string) => {
      const first = main.trim();
      const capFirst = first[0] ? first[0].toUpperCase() + first.slice(1) : first;
      return `${capFirst}, even though ${cond.trim().toLowerCase()}${punct}`;
    });
}

export function humanizeText(input: string, tone: HumanizeTone): string {
  let out = input.trim();
  if (!out) return "";

  for (const [pattern, map] of AI_PHRASE_REPLACEMENTS) {
    out = out.replace(pattern, (match) => preserveCase(match, map[tone]));
  }

  // Also apply natural word smoothing so everyday drafts improve noticeably
  const wordMap: ParaphraseMode =
    tone === "academic" ? "formal" : tone === "concise" ? "concise" : "fluency";
  for (const [word, variants] of Object.entries(WORD_PARAPHRASES)) {
    if (["text", "tool", "tools", "online", "free"].includes(word)) continue;
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    out = out.replace(regex, (match) => preserveCase(match, variants[wordMap]));
  }

  if (tone === "conversational") {
    out = out
      .replace(/\bdo not\b/gi, "don't")
      .replace(/\bcannot\b/gi, "can't")
      .replace(/\bit is\b/gi, "it's")
      .replace(/\bthat is\b/gi, "that's");
  }

  if (tone === "concise") {
    out = out
      .replace(/\bin order to\b/gi, "to")
      .replace(/\bdue to the fact that\b/gi, "because")
      .replace(/\bat this point in time\b/gi, "now")
      .replace(/\ba large number of\b/gi, "many");
  }

  return out.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export function paraphraseText(input: string, mode: ParaphraseMode): string {
  let out = input.trim();
  if (!out) return "";

  out = restructureSentences(out, mode);

  for (const [pattern, map] of PHRASE_PARAPHRASES) {
    out = out.replace(pattern, (match) => preserveCase(match, map[mode]));
  }

  for (const [word, variants] of Object.entries(WORD_PARAPHRASES)) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    out = out.replace(regex, (match) => preserveCase(match, variants[mode]));
  }

  if (mode === "formal") {
    out = out
      .replace(/\bcan't\b/gi, "cannot")
      .replace(/\bdon't\b/gi, "do not")
      .replace(/\bwon't\b/gi, "will not");
  }

  if (mode === "fluency" || mode === "simple") {
    out = out
      .replace(/\bdo not\b/gi, "don't")
      .replace(/\bcannot\b/gi, "can't");
  }

  return out.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
