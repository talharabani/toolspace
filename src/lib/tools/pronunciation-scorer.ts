export type PracticeCategory =
  | "all"
  | "everyday"
  | "business"
  | "pronunciation"
  | "academic";

export interface PracticeParagraph {
  id: string;
  category: Exclude<PracticeCategory, "all">;
  level: "Intermediate" | "Upper-Intermediate" | "Advanced";
  focus: string;
  text: string;
}

export const PRACTICE_PARAGRAPHS: PracticeParagraph[] = [
  {
    id: "everyday-morning-routine",
    category: "everyday",
    level: "Intermediate",
    focus: "Natural rhythm & connected speech",
    text: "Every morning before checking my phone, I step outside for five minutes of fresh air. Listening to the quiet neighborhood helps me organize my thoughts, set realistic expectations for the day, and start working with a calm and focused mind.",
  },
  {
    id: "everyday-coffee-shop",
    category: "everyday",
    level: "Intermediate",
    focus: "Polite intonation & vowel clarity",
    text: "Could I please get a medium iced latte with oat milk and very little sugar? I am meeting a friend here in twenty minutes, so I will take a seat near the window where the Wi-Fi signal is strongest.",
  },
  {
    id: "everyday-weekend-trip",
    category: "everyday",
    level: "Intermediate",
    focus: "Past tense -ed endings",
    text: "Last Saturday we packed our backpacks early, drove past the coastal highway, and walked along the cliffs until sunset. We talked about old memories, laughed at silly stories, and promised to plan another trip soon.",
  },
  {
    id: "everyday-cooking-dinner",
    category: "everyday",
    level: "Intermediate",
    focus: "Clear consonant clusters",
    text: "Fresh ingredients make even the simplest dinner taste extraordinary. Chop the garlic finely, warm the olive oil gently, and stir the vegetables just long enough to keep their bright color and crisp texture.",
  },
  {
    id: "everyday-library-habit",
    category: "everyday",
    level: "Intermediate",
    focus: "Smooth phrasing & pauses",
    text: "Reading twenty pages before bed has completely changed how quickly I fall asleep. Instead of scrolling through endless updates, I let a good chapter slow down my breathing and quiet the noise of a busy afternoon.",
  },
  {
    id: "everyday-weather-walk",
    category: "everyday",
    level: "Intermediate",
    focus: "W vs V and TH sounds",
    text: "Although the weather forecast warned of heavy wind, we ventured down to the valley anyway. The view over the river was worth every step, and the cool breeze felt wonderfully refreshing.",
  },
  {
    id: "business-product-launch",
    category: "business",
    level: "Upper-Intermediate",
    focus: "Professional pacing & word stress",
    text: "Our primary objective for this quarter is to simplify the onboarding experience for new customers. By removing unnecessary steps and clarifying the dashboard layout, we expect both engagement and retention to improve steadily.",
  },
  {
    id: "business-team-update",
    category: "business",
    level: "Upper-Intermediate",
    focus: "Multisyllabic clarity",
    text: "Thank you everyone for joining today's strategy briefing. Before we finalize the budget allocation, I would appreciate your honest feedback on the timeline, potential risks, and resource requirements for next month.",
  },
  {
    id: "business-client-call",
    category: "business",
    level: "Upper-Intermediate",
    focus: "Confident upward/downward inflection",
    text: "We carefully reviewed your technical specifications and identified three areas where automation can save your team hours every week. Let me walk you through the updated proposal and answer any questions you might have.",
  },
  {
    id: "business-remote-work",
    category: "business",
    level: "Upper-Intermediate",
    focus: "Clear articulation in meetings",
    text: "Effective remote collaboration depends on clear written summaries and thoughtful communication. When expectations are documented early, distributed teams spend less time guessing and more time delivering meaningful results.",
  },
  {
    id: "business-ai-tools",
    category: "business",
    level: "Advanced",
    focus: "Technical vocabulary & cadence",
    text: "Modern voice recognition systems analyze subtle acoustic patterns in real time to measure clarity, pacing, and pronunciation accuracy. Consistent daily practice trains your ear and builds lasting speaking confidence.",
  },
  {
    id: "business-negotiation",
    category: "business",
    level: "Advanced",
    focus: "Measured emphasis & pauses",
    text: "Rather than rushing toward a quick compromise, let us examine the long-term value for both organizations. A transparent partnership creates measurable benefits that extend well beyond the initial contract.",
  },
  {
    id: "pronunciation-th-sounds",
    category: "pronunciation",
    level: "Upper-Intermediate",
    focus: "Voiced & voiceless TH (/θ/ and /ð/)",
    text: "Thirty-three thoughtful travelers gathered together on Thursday evening to thank their faithful guide. They thought thoroughly through every route before choosing the northern path through the mountains.",
  },
  {
    id: "pronunciation-v-and-w",
    category: "pronunciation",
    level: "Upper-Intermediate",
    focus: "V vs W distinction",
    text: "Vivian visited a very quiet village in the western valley every winter. She watched white waves wash over wet stones while writing vivid letters to her favorite relatives.",
  },
  {
    id: "pronunciation-r-and-l",
    category: "pronunciation",
    level: "Upper-Intermediate",
    focus: "R vs L articulation",
    text: "Larry really likes listening to relaxing classical records in his bright living room. Around eleven, he regularly rolls up the blinds to let warm sunlight fill the library.",
  },
  {
    id: "pronunciation-s-and-sh",
    category: "pronunciation",
    level: "Upper-Intermediate",
    focus: "S, SH, and Z sibilants",
    text: "She sells fresh seashells near the sunny shore while sailboats glide smoothly across the shimmering bay. Several tourists stop to admire the sparkling shells arranged in neat rows.",
  },
  {
    id: "pronunciation-silent-letters",
    category: "pronunciation",
    level: "Advanced",
    focus: "Silent letters & tricky spellings",
    text: "An honest knight listened calmly as the subtle orchestra played throughout the autumn evening. Although the schedule was tight, every colleague knew the receipt and debt had already been settled.",
  },
  {
    id: "pronunciation-word-stress",
    category: "pronunciation",
    level: "Advanced",
    focus: "Syllable stress & schwa reduction",
    text: "Communication, photography, and psychology each shift their primary stress depending on the suffix. Speaking naturally requires stressing the right syllable while keeping surrounding vowels relaxed and brief.",
  },
  {
    id: "academic-climate-cities",
    category: "academic",
    level: "Advanced",
    focus: "IELTS Speaking Part 3 fluency",
    text: "Urban planners increasingly recognize that planting native trees along busy avenues does far more than improve visual appeal. Shade canopies significantly lower street temperatures, absorb stormwater, and encourage residents to walk.",
  },
  {
    id: "academic-lifelong-learning",
    category: "academic",
    level: "Advanced",
    focus: "Complex clause intonation",
    text: "Because industries evolve rapidly, university education is no longer a single chapter completed in early adulthood. Curious professionals who continuously refine their skills adapt smoothly to unfamiliar challenges.",
  },
  {
    id: "academic-digital-attention",
    category: "academic",
    level: "Advanced",
    focus: "Academic vocabulary & precision",
    text: "Researchers studying cognitive focus suggest that constant notifications fragment deep concentration. Establishing deliberate periods of uninterrupted study allows complex ideas to consolidate in long-term memory.",
  },
  {
    id: "academic-public-transport",
    category: "academic",
    level: "Upper-Intermediate",
    focus: "Balanced argument phrasing",
    text: "Investing in reliable public transportation reduces traffic congestion and lowers household expenses at the same time. When trains and buses run punctually, commuters willingly leave private vehicles at home.",
  },
  {
    id: "academic-language-acquisition",
    category: "academic",
    level: "Advanced",
    focus: "Articulation of abstract nouns",
    text: "Acquiring a natural accent does not mean erasing your cultural identity; rather, it means speaking with enough clarity that any listener understands you effortlessly on the very first attempt.",
  },
  {
    id: "academic-scientific-curiosity",
    category: "academic",
    level: "Advanced",
    focus: "Consonant precision & pacing",
    text: "Every major scientific breakthrough begins with someone questioning an ordinary assumption. Careful observation, disciplined experimentation, and honest peer review transform uncertain hypotheses into dependable knowledge.",
  },
];

export function pickRandomParagraph(
  category: PracticeCategory = "all",
  excludeId?: string
): PracticeParagraph {
  const pool =
    category === "all"
      ? PRACTICE_PARAGRAPHS
      : PRACTICE_PARAGRAPHS.filter((p) => p.category === category);
  const candidates =
    excludeId && pool.length > 1 ? pool.filter((p) => p.id !== excludeId) : pool;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx] ?? PRACTICE_PARAGRAPHS[0];
}

export interface WhisperWordTiming {
  word: string;
  start: number;
  end: number;
}

export type WordMatchStatus =
  | "correct"
  | "accent_shift"
  | "mispronounced"
  | "missed";

export interface WordPronunciationResult {
  index: number;
  target: string;
  spoken: string | null;
  status: WordMatchStatus;
  similarity: number;
  start?: number;
  end?: number;
}

export interface PronunciationScoreResult {
  overallScore: number;
  pronunciationScore: number;
  accentClarityScore: number;
  fluencyScore: number;
  wordsPerMinute: number;
  cefrLevel: "A2" | "B1" | "B2" | "C1" | "C2";
  matchedCount: number;
  accentShiftCount: number;
  mispronouncedCount: number;
  missedCount: number;
  totalTargetWords: number;
  extraWords: string[];
  wordResults: WordPronunciationResult[];
  summary: string;
}

function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, "");
}

function extractDisplayTokens(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter((t) => normalizeToken(t).length > 0);
}

/**
 * Computes a phonetic skeleton for English words so accent variations
 * (like v/w, th/t/d, ph/f, double consonants, silent endings) score closer
 * than completely unrelated words.
 */
export function phoneticKey(word: string): string {
  let w = normalizeToken(word).replace(/'/g, "");
  if (!w) return "";
  w = w
    .replace(/ph/g, "f")
    .replace(/tion/g, "shn")
    .replace(/sion/g, "zhn")
    .replace(/ough/g, "o")
    .replace(/igh/g, "i")
    .replace(/kn/g, "n")
    .replace(/wr/g, "r")
    .replace(/wh/g, "w")
    .replace(/th/g, "t")
    .replace(/sh/g, "s")
    .replace(/ch/g, "k")
    .replace(/qu/g, "kw")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/c/g, "k")
    .replace(/v/g, "w")
    .replace(/z/g, "s")
    .replace(/(.)\1+/g, "$1");

  if (w.length > 2 && w.endsWith("e")) {
    w = w.slice(0, -1);
  }
  const first = w[0];
  const rest = w.slice(1).replace(/[aeiouy]/g, "");
  return first + rest;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}

export function wordSimilarity(targetRaw: string, spokenRaw: string): number {
  const a = normalizeToken(targetRaw);
  const b = normalizeToken(spokenRaw);
  if (!a || !b) return 0;
  if (a === b) return 1;

  const maxLen = Math.max(a.length, b.length);
  const charSim = 1 - levenshtein(a, b) / maxLen;

  const pa = phoneticKey(a);
  const pb = phoneticKey(b);
  const pMax = Math.max(pa.length, pb.length, 1);
  const phonSim = pa && pb ? 1 - levenshtein(pa, pb) / pMax : charSim;

  return Math.max(0, Math.min(1, charSim * 0.55 + phonSim * 0.45));
}

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/**
 * Aligns target paragraph words with the ASR transcript using Needleman-Wunsch
 * global alignment and computes calibrated Pronunciation, Accent Clarity,
 * Fluency, WPM, and Overall Speaking scores.
 */
export function scorePronunciation(params: {
  targetText: string;
  spokenText: string;
  durationSeconds?: number;
  whisperWords?: WhisperWordTiming[];
  avgLogProb?: number;
  noSpeechProb?: number;
}): PronunciationScoreResult {
  const targetDisplay = extractDisplayTokens(params.targetText);
  const spokenDisplay = extractDisplayTokens(params.spokenText);

  const n = targetDisplay.length;
  const m = spokenDisplay.length;

  // Needleman-Wunsch DP alignment
  const gapPenalty = -0.35;
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0)
  );
  const trace: ("diag" | "up" | "left")[][] = Array.from(
    { length: n + 1 },
    () => new Array<"diag" | "up" | "left">(m + 1).fill("diag")
  );

  for (let i = 1; i <= n; i += 1) {
    dp[i][0] = i * gapPenalty;
    trace[i][0] = "up";
  }
  for (let j = 1; j <= m; j += 1) {
    dp[0][j] = j * gapPenalty;
    trace[0][j] = "left";
  }

  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      const sim = wordSimilarity(targetDisplay[i - 1], spokenDisplay[j - 1]);
      const matchScore = sim >= 0.45 ? sim * 1.15 : -0.5 + sim * 0.5;
      const diag = dp[i - 1][j - 1] + matchScore;
      const up = dp[i - 1][j] + gapPenalty;
      const left = dp[i][j - 1] + gapPenalty;

      if (diag >= up && diag >= left) {
        dp[i][j] = diag;
        trace[i][j] = "diag";
      } else if (up >= left) {
        dp[i][j] = up;
        trace[i][j] = "up";
      } else {
        dp[i][j] = left;
        trace[i][j] = "left";
      }
    }
  }

  const alignedPairs: Array<{ targetIdx: number | null; spokenIdx: number | null }> = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const dir = trace[i][j];
    if (i > 0 && j > 0 && dir === "diag") {
      alignedPairs.push({ targetIdx: i - 1, spokenIdx: j - 1 });
      i -= 1;
      j -= 1;
    } else if (i > 0 && (j === 0 || dir === "up")) {
      alignedPairs.push({ targetIdx: i - 1, spokenIdx: null });
      i -= 1;
    } else {
      alignedPairs.push({ targetIdx: null, spokenIdx: j - 1 });
      j -= 1;
    }
  }
  alignedPairs.reverse();

  const wordResults: WordPronunciationResult[] = [];
  const extraWords: string[] = [];
  let matchedCount = 0;
  let accentShiftCount = 0;
  let mispronouncedCount = 0;
  let missedCount = 0;
  let similaritySum = 0;

  for (const pair of alignedPairs) {
    if (pair.targetIdx === null && pair.spokenIdx !== null) {
      extraWords.push(spokenDisplay[pair.spokenIdx]);
      continue;
    }
    if (pair.targetIdx === null) continue;

    const target = targetDisplay[pair.targetIdx];
    const spoken = pair.spokenIdx !== null ? spokenDisplay[pair.spokenIdx] : null;
    const timing =
      pair.spokenIdx !== null && params.whisperWords?.[pair.spokenIdx]
        ? params.whisperWords[pair.spokenIdx]
        : undefined;

    if (!spoken) {
      missedCount += 1;
      wordResults.push({
        index: pair.targetIdx,
        target,
        spoken: null,
        status: "missed",
        similarity: 0,
      });
      continue;
    }

    const sim = wordSimilarity(target, spoken);
    const exact = normalizeToken(target) === normalizeToken(spoken);

    let status: WordMatchStatus;
    if (exact) {
      status = "correct";
      matchedCount += 1;
    } else if (sim >= 0.62) {
      status = "accent_shift";
      accentShiftCount += 1;
    } else {
      status = "mispronounced";
      mispronouncedCount += 1;
    }

    similaritySum += exact ? 1 : sim;
    wordResults.push({
      index: pair.targetIdx,
      target,
      spoken,
      status,
      similarity: Number(sim.toFixed(2)),
      start: timing?.start,
      end: timing?.end,
    });
  }

  const totalTargetWords = Math.max(1, targetDisplay.length);
  const rawAccuracy = (similaritySum / totalTargetWords) * 100;

  // Acoustic confidence from Whisper avg_logprob (typical clear speech: -0.08 to -0.25; unclear: -0.6 to -1.3)
  const logProb =
    typeof params.avgLogProb === "number" && Number.isFinite(params.avgLogProb)
      ? params.avgLogProb
      : -0.28;
  const acousticFactor = Math.max(
    0,
    Math.min(100, 100 - Math.max(0, -logProb - 0.12) * 78)
  );

  const noSpeechPenalty =
    typeof params.noSpeechProb === "number" && params.noSpeechProb > 0.5
      ? (params.noSpeechProb - 0.5) * 40
      : 0;

  // Effective speaking duration & WPM
  let duration = params.durationSeconds ?? 0;
  if (
    (!duration || duration <= 0.5) &&
    params.whisperWords &&
    params.whisperWords.length >= 2
  ) {
    const firstStart = params.whisperWords[0].start;
    const lastEnd = params.whisperWords[params.whisperWords.length - 1].end;
    duration = Math.max(1, lastEnd - firstStart);
  }
  if (!duration || duration <= 0.5) {
    duration = Math.max(2, spokenDisplay.length / 2.2);
  }

  const wordsPerMinute = Math.round((spokenDisplay.length / duration) * 60);

  // Ideal reading-aloud pace is ~110 to 165 WPM
  let paceScore = 100;
  if (wordsPerMinute < 110) {
    paceScore = Math.max(45, 100 - (110 - wordsPerMinute) * 0.75);
  } else if (wordsPerMinute > 170) {
    paceScore = Math.max(60, 100 - (wordsPerMinute - 170) * 0.7);
  }

  // Long hesitation gaps between words (> 1.4s) reduce fluency slightly
  let hesitationPenalty = 0;
  if (params.whisperWords && params.whisperWords.length > 2) {
    for (let k = 1; k < params.whisperWords.length; k += 1) {
      const gap = params.whisperWords[k].start - params.whisperWords[k - 1].end;
      if (gap > 1.4) {
        hesitationPenalty += Math.min(5, (gap - 1.4) * 2.5);
      }
    }
  }

  const completionRatio = Math.min(
    1,
    (matchedCount + accentShiftCount * 0.85) / totalTargetWords
  );
  const effectiveRatio = Math.min(
    1,
    (matchedCount + accentShiftCount * 0.75) / totalTargetWords
  );
  const coverageGate = Math.min(1, effectiveRatio * 1.35);

  const isNoSpeech =
    spokenDisplay.length === 0 ||
    (matchedCount === 0 && accentShiftCount === 0) ||
    (typeof params.noSpeechProb === "number" &&
      params.noSpeechProb > 0.8 &&
      matchedCount <= 1);

  const pronunciationScore = isNoSpeech
    ? 0
    : clampScore(
        rawAccuracy * 0.85 + acousticFactor * 0.15 * coverageGate - noSpeechPenalty
      );
  const accentClarityScore = isNoSpeech
    ? 0
    : clampScore(
        (acousticFactor * 0.5 + rawAccuracy * 0.5) * coverageGate -
          accentShiftCount * 2.5
      );
  const fluencyScore = isNoSpeech
    ? 0
    : clampScore(
        completionRatio * 60 +
          paceScore * 0.4 * Math.min(1, completionRatio * 1.3) -
          Math.min(20, hesitationPenalty)
      );

  const overallScore = isNoSpeech
    ? 0
    : clampScore(
        pronunciationScore * 0.45 +
          accentClarityScore * 0.3 +
          fluencyScore * 0.25
      );

  let cefrLevel: PronunciationScoreResult["cefrLevel"] = "B1";
  if (overallScore >= 92) cefrLevel = "C2";
  else if (overallScore >= 82) cefrLevel = "C1";
  else if (overallScore >= 68) cefrLevel = "B2";
  else if (overallScore >= 50) cefrLevel = "B1";
  else cefrLevel = "A2";

  let summary = "";
  if (isNoSpeech) {
    summary =
      "No clear speech from the paragraph was detected. Please read the passage aloud for a few seconds before stopping.";
  } else if (overallScore >= 90) {
    summary = "Excellent pronunciation and natural accent clarity! Nearly every word was articulated cleanly.";
  } else if (overallScore >= 75) {
    summary = "Strong English speaking score. Most words were clear, with a few minor accent or pacing tweaks to polish.";
  } else if (overallScore >= 55) {
    summary = "Good effort! Focus on slowing down slightly on highlighted words and finishing consonant endings clearly.";
  } else {
    summary = "Keep practicing! Listen to the native audio first, then read each phrase steadily and clearly.";
  }

  return {
    overallScore,
    pronunciationScore,
    accentClarityScore,
    fluencyScore,
    wordsPerMinute,
    cefrLevel,
    matchedCount,
    accentShiftCount,
    mispronouncedCount,
    missedCount,
    totalTargetWords,
    extraWords,
    wordResults,
    summary,
  };
}
