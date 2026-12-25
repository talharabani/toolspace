export type PromptCategoryId =
  | "photo"
  | "outfit-role"
  | "social"
  | "design"
  | "scenes"
  | "video"
  | "custom";

export interface PromptOptions {
  category?: PromptCategoryId;
  usesOwnPhoto: boolean;
  aspectRatio: string;
  style: string;
  background: string;
  lighting: string;
  colors: string;
  textOnImage: string;
  textLanguage: string;
  variation?: number;
}

export interface PromptTemplateItem {
  id: string;
  title: string;
  category: PromptCategoryId;
  sampleRequest: string;
  tags: string[];
  defaultAspectRatio: string;
  usesOwnPhoto: boolean;
}

export const PROMPT_CATEGORIES: Array<{
  id: PromptCategoryId;
  label: string;
  description: string;
}> = [
  { id: "photo", label: "Photo", description: "Passport size, DP, background, restore, unblur" },
  { id: "outfit-role", label: "Outfit & Role", description: "Doctor, lawyer, pilot, chef, sherwani, suit" },
  { id: "social", label: "Social", description: "YouTube thumbnail, IG post, story, reel cover" },
  { id: "design", label: "Design", description: "Logo, poster, flyer, business card, product ad" },
  { id: "scenes", label: "Scenes", description: "Office, workshop, studio, desi, cinematic" },
  { id: "video", label: "Video", description: "Reel, video ad, intro, photo-to-video" },
  { id: "custom", label: "Custom", description: "Any custom image or video concept" },
];

export const PROMPTCRAFT_TEMPLATES: PromptTemplateItem[] = [
  {
    id: "passport-photo",
    title: "Passport Size Photo",
    category: "photo",
    sampleRequest: "Convert my photo into a clean passport size photo with white background",
    tags: ["passport", "id photo", "white background", "پاسپورٹ", "पासपोर्ट"],
    defaultAspectRatio: "3:4",
    usesOwnPhoto: true,
  },
  {
    id: "profile-pic",
    title: "Professional Profile Picture",
    category: "photo",
    sampleRequest: "Make a crisp LinkedIn/WhatsApp profile picture in a studio",
    tags: ["dp", "profile", "headshot", "linkedin", "پروفائل"],
    defaultAspectRatio: "1:1",
    usesOwnPhoto: true,
  },
  {
    id: "restore-old-photo",
    title: "Restore & Colorize Old Photo",
    category: "photo",
    sampleRequest: "Restore scratches, sharpen details, and naturally colorize this old photo",
    tags: ["restore", "old photo", "colorize", "unblur", "پرانی تصویر"],
    defaultAspectRatio: "4:5",
    usesOwnPhoto: true,
  },
  {
    id: "doctor-role",
    title: "Doctor Portrait",
    category: "outfit-role",
    sampleRequest: "Mujhe doctor bana do white coat aur stethoscope ke sath hospital mein",
    tags: ["doctor", "coat", "medical", "ڈاکٹر", "डॉक्टर"],
    defaultAspectRatio: "3:4",
    usesOwnPhoto: true,
  },
  {
    id: "pant-coat-suit",
    title: "Formal Pant Coat / Suit",
    category: "outfit-role",
    sampleRequest: "Meri photo ko tailored charcoal pant coat aur tie mein bana do",
    tags: ["pant coat", "suit", "formal", "کوٹ پینٹ"],
    defaultAspectRatio: "3:4",
    usesOwnPhoto: true,
  },
  {
    id: "sherwani-wedding",
    title: "Sherwani & Wedding Portrait",
    category: "outfit-role",
    sampleRequest: "Embroidered ivory sherwani pehna kar royal shaadi portrait bana do",
    tags: ["sherwani", "wedding", "shalwar kameez", "شیروانی", "شادی"],
    defaultAspectRatio: "4:5",
    usesOwnPhoto: true,
  },
  {
    id: "pilot-chef-engineer",
    title: "Pilot / Engineer / Lawyer / Chef",
    category: "outfit-role",
    sampleRequest: "Put me in a commercial airline pilot uniform inside a modern cockpit",
    tags: ["pilot", "engineer", "lawyer", "chef", "پائلٹ", "انجینئر"],
    defaultAspectRatio: "3:4",
    usesOwnPhoto: true,
  },
  {
    id: "youtube-thumbnail",
    title: "YouTube Thumbnail",
    category: "social",
    sampleRequest: "High-contrast tech review YouTube thumbnail with shocked expression",
    tags: ["youtube", "thumbnail", "reel cover", "تھمب نیل"],
    defaultAspectRatio: "16:9",
    usesOwnPhoto: true,
  },
  {
    id: "instagram-story-reel",
    title: "Instagram Story / Reel Cover",
    category: "social",
    sampleRequest: "Minimalist motivational Instagram reel cover with bold headline",
    tags: ["instagram", "story", "reel cover", "post"],
    defaultAspectRatio: "9:16",
    usesOwnPhoto: false,
  },
  {
    id: "logo-design",
    title: "Brand Logo Concept",
    category: "design",
    sampleRequest: "Modern geometric minimal logo for a tech studio on dark navy",
    tags: ["logo", "brand", "minimal", "لوگو"],
    defaultAspectRatio: "1:1",
    usesOwnPhoto: false,
  },
  {
    id: "poster-flyer-ad",
    title: "Product Ad / Poster / Flyer",
    category: "design",
    sampleRequest: "Luxury perfume bottle product ad poster with water splashes",
    tags: ["poster", "flyer", "banner", "product ad", "business card", "invitation"],
    defaultAspectRatio: "4:5",
    usesOwnPhoto: false,
  },
  {
    id: "desi-cinematic-scene",
    title: "Desi / Workshop / Office / Cinematic Scene",
    category: "scenes",
    sampleRequest: "Warm golden-hour chai dhaba and Lahore street scene, cinematic 35mm",
    tags: ["desi", "workshop", "office", "shop", "studio", "nature", "western", "cinematic"],
    defaultAspectRatio: "16:9",
    usesOwnPhoto: false,
  },
  {
    id: "video-reel-ad",
    title: "AI Video Reel / Ad / Photo-to-Video",
    category: "video",
    sampleRequest: "10-second cinematic product ad reel with smooth camera push-in",
    tags: ["video", "reel", "ad", "intro", "photo to video", "ویڈیو"],
    defaultAspectRatio: "9:16",
    usesOwnPhoto: false,
  },
];

export function checkPromptSafety(rawInput: string): {
  safe: boolean;
  reason?: string;
} {
  const text = rawInput.toLowerCase();

  // Block sexual/NSFW content involving real people or minors
  const sexualOrMinorPatterns = [
    /\b(nude|nudity|naked|nsfw|porn|pornography|xxx|erotic|sex|sexual|hentai|lingerie|bikini\s+deepfake|undress|strip)\b/i,
    /\b(minor|child|kid|underage|teen|schoolgirl|schoolboy|loli)\b.*\b(sexy|hot|nude|naked|kiss|bed|romance|lingerie)\b/i,
    /\b(nanga|nangi|chudai|sex|gandi\s+tasveer|fahash)\b/i,
  ];
  for (const pat of sexualOrMinorPatterns) {
    if (pat.test(text)) {
      return {
        safe: false,
        reason:
          "Blocked: PromptCraft does not generate sexual/NSFW prompts or any sensitive content involving real people or minors.",
      };
    }
  }

  // Block fake IDs, forged passports, counterfeit official documents (allow legitimate passport-size photos)
  const fakeDocPatterns = [
    /\b(fake|forged|counterfeit|duplicate|edit|spoof|tamper)\b.*\b(id\s*card|passport|cnic|aadhaar|pan\s*card|license|driving\s*licen[cs]e|visa|diploma|degree|certificate|bank\s*statement|utility\s*bill|receipt|invoice)\b/i,
    /\b(id\s*card|passport|cnic|aadhaar|license|visa|certificate|diploma)\b.*\b(fake|forged|counterfeit|template\s+with\s+name)\b/i,
    /\b(jaali|naqli|fake)\b.*\b(shanakhti|cnic|passport|id|card|degree|sanad)\b/i,
  ];
  for (const pat of fakeDocPatterns) {
    if (pat.test(text)) {
      return {
        safe: false,
        reason:
          "Blocked: PromptCraft cannot generate prompts for fake IDs, forged passports, or counterfeit official documents. (Legitimate passport-size portrait photos are allowed.)",
      };
    }
  }

  return { safe: true };
}

export function detectPromptCategory(rawInput: string): PromptCategoryId {
  const t = rawInput.toLowerCase();

  if (
    /(video|reel\b|promo|commercial|intro\b|photo[- ]to[- ]video|animate|motion|timelapse|ویڈیو|वीडियो)/i.test(
      t
    )
  ) {
    return "video";
  }
  if (
    /(doctor|engineer|lawyer|pilot|chef|coat|suit|pant\s*coat|shalwar|kameez|sherwani|wedding|shaadi|bride|groom|uniform|ڈاکٹر|انجینئر|وکیل|پائلٹ|شیروانی|شادی|डॉक्टर|इंजीनियर|वकील|पायलट|शेफ|शेरवानी|शादी)/i.test(
      t
    )
  ) {
    return "outfit-role";
  }
  if (
    /(passport\s*size|profile\s*pic|headshot|dp\b|background\s*(remove|change)|restore\s*old|unblur|enhance\s*photo|پاسپورٹ|تصویر|पासपोर्ट)/i.test(
      t
    )
  ) {
    return "photo";
  }
  if (
    /(youtube\s*thumbnail|thumbnail|instagram\s*post|story\b|reel\s*cover|landscape\s*post|تھمب نیل)/i.test(
      t
    )
  ) {
    return "social";
  }
  if (
    /(logo|poster|flyer|banner|business\s*card|invitation|wedding\s*card|product\s*ad|brochure|لوگو|پوسٹر|کارڈ)/i.test(
      t
    )
  ) {
    return "design";
  }
  if (
    /(workshop|office|shop|studio|nature|desi|western|cinematic|street|cafe|dhaba|mountain|دفتر|دکان)/i.test(
      t
    )
  ) {
    return "scenes";
  }

  return "custom";
}

export function buildFallbackPrompt(
  rawRequest: string,
  opts: PromptOptions
): {
  category: PromptCategoryId;
  prompt: string;
  negativePrompt: string;
} {
  const category = opts.category || detectPromptCategory(rawRequest);
  const ratio = opts.aspectRatio || (category === "video" ? "9:16" : "3:4");
  const style = opts.style || "photorealistic editorial";
  const lighting = opts.lighting || "soft natural directional studio lighting";
  const background = opts.background || "clean, context-appropriate background with subtle depth of field";
  const colors = opts.colors ? `Color palette: ${opts.colors}.` : "";

  const facePreservation = opts.usesOwnPhoto
    ? "CRITICAL IDENTITY RULE: Keep the exact same face, facial features, skin tone, eye shape, and age from the attached reference photo; do not beautify, airbrush, or alter facial structure."
    : "";

  const textInstruction = opts.textOnImage.trim()
    ? `TEXT ON IMAGE: Render the exact text "${opts.textOnImage.trim()}" in ${
        opts.textLanguage || "English"
      } with crisp, legible typography and exact spelling—no typos or extra letters.`
    : "No unwanted text, watermarks, or random letters.";

  if (category === "video") {
    const prompt = [
      `[VIDEO PROMPT — ${style.toUpperCase()}]`,
      `Subject & Action: ${rawRequest.trim()}.`,
      facePreservation,
      `Setting & Background: ${background}.`,
      `Lighting & Colors: ${lighting}. ${colors}`.trim(),
      `Duration & Shot List: 8–10 seconds total — Shot 1 (0–3s): Establishing medium shot introducing the subject; Shot 2 (3–7s): Smooth push-in close-up highlighting key action and detail; Shot 3 (7–10s): Hero wide/pull-back reveal.`,
      `Camera Movement: Stabilized gimbal smooth push-in with subtle parallax, 24fps cinematic motion blur.`,
      `Audio: Clean ambient sound design matching the scene with modern subtle background music bed.`,
      textInstruction,
      `Aspect Ratio: ${ratio}.`,
      `Things to Avoid: Flickering frames, warped hands/faces, jittery camera, distorted text, watermarks.`,
    ]
      .filter(Boolean)
      .join("\n");

    return {
      category,
      prompt,
      negativePrompt:
        "flicker, morphing face, extra fingers, distorted text, watermark, low resolution, shaky footage",
    };
  }

  const prompt = [
    `Subject & Action: Create a high-resolution ${style} image based on: "${rawRequest.trim()}".`,
    facePreservation,
    `Clothing & Styling: Appropriate, authentic attire and natural details matching the requested role/scene.`,
    `Setting & Background: ${background}.`,
    `Lighting & Mood: ${lighting}. ${colors}`.trim(),
    `Camera & Composition: Sharp focus on the subject, 50mm–85mm natural lens perspective, balanced framing, realistic textures.`,
    `Style: ${style}, crisp detail, natural skin/material texture.`,
    textInstruction,
    `Aspect Ratio: ${ratio}.`,
    `Things to Avoid: Plastic skin, over-smoothing, extra limbs/fingers, distorted eyes, blurry details, watermarks, unwanted text.`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    category,
    prompt,
    negativePrompt:
      "plastic skin, airbrushed face, extra fingers, deformed hands, blurry, watermark, misspelled text, lowres",
  };
}
