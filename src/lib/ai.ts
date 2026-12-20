export type AiAnalysis = {
  overallScore: number;
  alignmentScore: number;
  captionScore: number;
  ctaScore: number;
  hashtagScore: number;
  visualFeedback: string;
  toneFeedback: string;
  suggestions: string[];
  safetyFlags: string[];
  confidence: number;
  mode: "LIVE" | "DEMO";
};

export type AiInput = {
  campaignBrief: string;
  caption: string;
  script: string;
  hashtags: string;
  mediaUrl?: string | null;
};

const CTA_WORDS = [
  "visit",
  "order",
  "book",
  "shop",
  "dm",
  "call",
  "link in bio",
  "today",
  "now",
  "reserve",
  "try",
  "get yours",
  "offer",
];

const POSITIVE_TONE = [
  "love",
  "amazing",
  "delicious",
  "favorite",
  "favourite",
  "best",
  "fresh",
  "cozy",
  "must-try",
  "obsessed",
  "recommend",
];

const UNSAFE_TERMS = [
  "guaranteed income",
  "free money",
  "miracle cure",
  "100% cure",
  "get rich quick",
  "hate",
  "scam",
  "fake followers",
];

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function words(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3);
}

export function demoAnalysis(input: AiInput): AiAnalysis {
  const caption = input.caption.trim();
  const script = input.script.trim();
  const brief = input.campaignBrief.trim();
  const hashtags = input.hashtags
    .split(/[\s,]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
  const combined = `${caption} ${script}`.toLowerCase();
  const briefWords = new Set(words(brief));
  const contentWords = new Set(words(combined));
  const overlap = [...briefWords].filter((word) => contentWords.has(word)).length;
  const alignmentScore = clamp(brief ? 45 + (overlap / Math.max(briefWords.size, 1)) * 160 : 60);

  const captionLength = caption.length;
  const captionScore = clamp(
    35 +
      (captionLength >= 60 && captionLength <= 280 ? 35 : captionLength > 0 ? 15 : 0) +
      (POSITIVE_TONE.some((word) => combined.includes(word)) ? 15 : 0) +
      (caption.includes("?") || caption.includes("!") ? 10 : 0)
  );

  const ctaMatches = CTA_WORDS.filter((word) => combined.includes(word));
  const ctaScore = clamp(30 + ctaMatches.length * 18);
  const hashtagScore = clamp(
    hashtags.length === 0
      ? 35
      : 45 +
          (hashtags.length >= 3 && hashtags.length <= 8 ? 30 : 10) +
          (hashtags.some((tag) => tag.startsWith("#")) ? 10 : 0) +
          (hashtags.some((tag) => brief.toLowerCase().includes(tag.replace("#", "").toLowerCase()))
            ? 10
            : 0)
  );

  const safetyFlags = UNSAFE_TERMS.filter((term) => combined.includes(term));
  if (combined.includes("alcohol") || combined.includes("vape")) {
    safetyFlags.push("Age-restricted product mention");
  }

  const suggestions: string[] = [];
  if (alignmentScore < 75) {
    suggestions.push("Mirror the campaign brief more directly: mention the offer, location and audience.");
  }
  if (captionLength < 60) suggestions.push("Expand the caption with a specific customer benefit or sensory detail.");
  if (ctaScore < 65) suggestions.push("Add one clear call to action such as 'Book your table today' or 'Visit us this weekend'.");
  if (hashtags.length < 3) suggestions.push("Add 3–5 local hashtags combining neighborhood, niche and brand tags.");
  if (hashtags.length > 8) suggestions.push("Reduce hashtags to the 3–8 most relevant tags to avoid a spammy feel.");
  if (!input.mediaUrl) suggestions.push("Attach an image or video to unlock visual feedback.");
  if (safetyFlags.length) suggestions.push("Remove or rephrase flagged claims before submitting to the client.");
  if (suggestions.length === 0) {
    suggestions.push("Strong draft. Test a shorter hook in the first line and keep the location tag visible.");
  }

  const overallScore = clamp(
    alignmentScore * 0.3 +
      captionScore * 0.25 +
      ctaScore * 0.2 +
      hashtagScore * 0.15 +
      (input.mediaUrl ? 85 : 65) * 0.1 -
      safetyFlags.length * 8
  );

  return {
    overallScore,
    alignmentScore,
    captionScore,
    ctaScore,
    hashtagScore,
    visualFeedback: input.mediaUrl
      ? "Media attached. Composition and lighting appear suitable in demo review; verify product visibility, brand colors and a readable on-screen location tag."
      : "No media attached. Visual quality, framing, lighting and brand visibility could not be assessed.",
    toneFeedback:
      POSITIVE_TONE.some((word) => combined.includes(word))
        ? "Warm and enthusiastic tone fits a local creator recommendation. Keep claims specific and authentic."
        : "Tone is neutral. Add a personal recommendation or sensory detail so it sounds like a trusted local creator.",
    suggestions,
    safetyFlags,
    confidence: input.mediaUrl ? 78 : 68,
    mode: "DEMO",
  };
}

export async function analyzeContent(input: AiInput): Promise<AiAnalysis> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return demoAnalysis(input);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You review influencer marketing content for local businesses. Return strict JSON with keys: overallScore, alignmentScore, captionScore, ctaScore, hashtagScore (0-100 integers), visualFeedback, toneFeedback (strings), suggestions (string array), safetyFlags (string array), confidence (0-100 integer). Be specific, constructive and brand-safe.",
          },
          {
            role: "user",
            content: JSON.stringify(input),
          },
        ],
      }),
    });
    if (!response.ok) return demoAnalysis(input);
    const data = await response.json();
    const parsed = JSON.parse(data.choices[0].message.content);
    return {
      overallScore: clamp(Number(parsed.overallScore) || 0),
      alignmentScore: clamp(Number(parsed.alignmentScore) || 0),
      captionScore: clamp(Number(parsed.captionScore) || 0),
      ctaScore: clamp(Number(parsed.ctaScore) || 0),
      hashtagScore: clamp(Number(parsed.hashtagScore) || 0),
      visualFeedback: String(parsed.visualFeedback ?? ""),
      toneFeedback: String(parsed.toneFeedback ?? ""),
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.map(String) : [],
      safetyFlags: Array.isArray(parsed.safetyFlags) ? parsed.safetyFlags.map(String) : [],
      confidence: clamp(Number(parsed.confidence) || 0),
      mode: "LIVE",
    };
  } catch {
    return demoAnalysis(input);
  }
}