import { GoogleGenAI } from "@google/genai";
import type { AIProvider, ChatMessage, GenerateOptions, ProviderResponse } from "./provider";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export type AIErrorCode =
  | "rate_limit"
  | "quota_exhausted"
  | "model_unavailable"
  | "network_error"
  | "auth_error"
  | "provider_error";

export class GoogleAIError extends Error {
  readonly code: AIErrorCode;
  readonly status?: number;

  constructor(code: AIErrorCode, message: string, status?: number) {
    super(message);
    this.name = "GoogleAIError";
    this.code = code;
    this.status = status;
  }
}

export type GenAIClientLike = {
  models: {
    generateContent: (params: {
      model: string;
      contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>;
      config?: {
        systemInstruction?: string;
        temperature?: number;
        maxOutputTokens?: number;
      };
    }) => Promise<{
      text?: string;
      usageMetadata?: {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
        totalTokenCount?: number;
      };
    }>;
  };
};

function classifyGoogleError(err: unknown): GoogleAIError {
  if (err instanceof GoogleAIError) return err;

  const rawMsg = err instanceof Error ? err.message : String(err);
  // Strip any accidental key query param if present in an SDK error string
  const safeMsg = rawMsg.replace(/key=[^&\s]+/gi, "key=[REDACTED]");
  const status =
    err && typeof err === "object" && "status" in err
      ? Number((err as { status?: number }).status)
      : undefined;

  if (status === 429 || /RESOURCE_EXHAUSTED|rate.?limit/i.test(safeMsg)) {
    if (/quota|billing|limit:\s*0/i.test(safeMsg)) {
      return new GoogleAIError("quota_exhausted", "Gemini API quota exhausted", 429);
    }
    return new GoogleAIError("rate_limit", "Gemini API rate limit reached", 429);
  }
  if (status === 404 || /not found|unavailable|unsupported/i.test(safeMsg)) {
    return new GoogleAIError("model_unavailable", "Requested Gemini model is unavailable", 404);
  }
  if (status === 401 || status === 403 || /API_KEY_INVALID|permission/i.test(safeMsg)) {
    return new GoogleAIError("auth_error", "Gemini API authentication failed", status ?? 401);
  }
  if (/fetch failed|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|network|timeout/i.test(safeMsg)) {
    return new GoogleAIError("network_error", "Network error reaching Gemini API");
  }
  return new GoogleAIError("provider_error", safeMsg || "Gemini API error", status);
}

export class GoogleProvider implements AIProvider {
  readonly name = "google";
  private readonly injectedClient?: GenAIClientLike;

  constructor(client?: GenAIClientLike) {
    this.injectedClient = client;
  }

  private get apiKey(): string {
    const key = process.env.AI_API_KEY?.trim();
    if (!key) throw new GoogleAIError("auth_error", "AI_API_KEY is not set");
    return key;
  }

  private resolveModel(overrideModel?: string): string {
    const envModel = process.env.AI_MODEL?.trim();
    if (envModel) return envModel;
    if (overrideModel && overrideModel.startsWith("gemini-")) {
      return overrideModel;
    }
    return DEFAULT_GEMINI_MODEL;
  }

  private getClient(): GenAIClientLike {
    if (this.injectedClient) return this.injectedClient;
    return new GoogleGenAI({ apiKey: this.apiKey }) as unknown as GenAIClientLike;
  }

  async generateResponse(
    messages: ChatMessage[],
    options?: GenerateOptions,
  ): Promise<ProviderResponse> {
    const model = this.resolveModel(options?.model);
    const systemMessage = messages.find((m) => m.role === "system")?.content ?? "";
    const contents = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
        parts: [{ text: m.content }],
      }));

    if (contents.length === 0) {
      throw new GoogleAIError("provider_error", "No conversation messages provided");
    }

    try {
      const client = this.getClient();
      const response = await client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: systemMessage || undefined,
          temperature: options?.temperature ?? 0.7,
          maxOutputTokens: options?.maxTokens ?? 1024,
        },
      });

      const text = (response.text ?? "").trim();
      if (!text) {
        throw new GoogleAIError("provider_error", "Empty response from Gemini API");
      }

      return {
        content: text,
        usage: response.usageMetadata
          ? {
              promptTokens: response.usageMetadata.promptTokenCount ?? 0,
              completionTokens: response.usageMetadata.candidatesTokenCount ?? 0,
              totalTokens: response.usageMetadata.totalTokenCount ?? 0,
            }
          : undefined,
      };
    } catch (err) {
      throw classifyGoogleError(err);
    }
  }
}
