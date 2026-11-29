/**
 * Abstract AI provider interface.
 *
 * Every provider implements `generateResponse` and `streamResponse`.
 * The active provider is selected at runtime from AI_PROVIDER env var.
 */

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ProviderResponse = {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
};

export interface AIProvider {
  readonly name: string;

  /** Generate a full response (non-streaming). */
  generateResponse(
    messages: ChatMessage[],
    options?: GenerateOptions,
  ): Promise<ProviderResponse>;
}

export type GenerateOptions = {
  temperature?: number;
  maxTokens?: number;
  model?: string;
};

/* ------------------------------------------------------------------ */
/* Provider registry                                                   */
/* ------------------------------------------------------------------ */

import { OpenAIProvider } from "./openai";
import { AnthropicProvider } from "./anthropic";
import { GoogleProvider } from "./google";

const providers: Record<string, () => AIProvider> = {
  openai: () => new OpenAIProvider(),
  anthropic: () => new AnthropicProvider(),
  google: () => new GoogleProvider(),
};

let _instance: AIProvider | null = null;

/**
 * Return the configured AI provider.
 * Falls back to OpenAI if AI_PROVIDER is not set.
 */
export function getProvider(): AIProvider {
  if (_instance) return _instance;

  const name = (process.env.AI_PROVIDER ?? "openai").toLowerCase();
  const factory = providers[name];

  if (!factory) {
    throw new Error(
      `Unknown AI provider "${name}". Supported: ${Object.keys(providers).join(", ")}`,
    );
  }

  _instance = factory();
  return _instance;
}
