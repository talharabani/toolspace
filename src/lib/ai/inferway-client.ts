const INFERWAY_BASE_URL = "https://api.inferway.ai/v1";
const INFERWAY_FALLBACK_MODELS = [
  "deepseek/deepseek-v4.1-flash-1214",
  "anthropic/claude-haiku-5.5",
  "inferway/qwen3.8-27b-uncensored",
];

interface CachedModels {
  byId: Map<string, number>;
  fetchedAtMs: number;
}

let cachedModels: CachedModels | null = null;

async function getModelContextMap(apiKey: string): Promise<Map<string, number>> {
  const now = Date.now();
  if (cachedModels && now - cachedModels.fetchedAtMs < 600_000) {
    return cachedModels.byId;
  }

  const byId = new Map<string, number>();
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${INFERWAY_BASE_URL}/models`, {
        signal: AbortSignal.timeout(10_000),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
      });
      if (!res.ok) {
        if (attempt < 3 && (res.status >= 500 || res.status === 429)) continue;
        return byId;
      }
      const data = (await res.json()) as {
        data?: Array<{ id?: string; context_length?: number }>;
      };
      for (const item of data.data ?? []) {
        if (item.id && typeof item.context_length === "number") {
          byId.set(item.id, item.context_length);
        }
      }
      cachedModels = { byId, fetchedAtMs: now };
      return byId;
    } catch {
      if (attempt === 3) return byId;
    }
  }
  return byId;
}

export async function callInferwayFallback(params: {
  systemPrompt: string;
  userContent: string;
  temperature?: number;
  jsonObject?: boolean;
}): Promise<{ content: string; model: string } | null> {
  const apiKey = process.env.INFERWAY_API_KEY?.trim();
  if (!apiKey) return null;

  const contextMap = await getModelContextMap(apiKey);
  if (contextMap.size === 0) return null;

  const approxPromptTokens =
    Math.ceil((params.systemPrompt.length + params.userContent.length) / 3.5) + 64;

  for (const modelId of INFERWAY_FALLBACK_MODELS) {
    const contextLength = contextMap.get(modelId);
    if (!contextLength) continue;

    const availableTokens = contextLength - approxPromptTokens;
    if (availableTokens < 64) continue;

    const maxTokens = Math.min(2048, availableTokens);

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(`${INFERWAY_BASE_URL}/chat/completions`, {
          method: "POST",
          signal: AbortSignal.timeout(20_000),
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: modelId,
            temperature: params.temperature ?? 0.2,
            max_tokens: maxTokens,
            ...(params.jsonObject
              ? { response_format: { type: "json_object" } }
              : {}),
            messages: [
              { role: "system", content: params.systemPrompt },
              { role: "user", content: params.userContent },
            ],
          }),
        });

        if (!res.ok) {
          if (res.status === 402) return null; // Account requires billing/credits
          if (attempt < 3 && (res.status >= 500 || res.status === 429)) continue;
          break;
        }

        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          return { content, model: `inferway:${modelId}` };
        }
      } catch {
        if (attempt === 3) break;
      }
    }
  }

  return null;
}
