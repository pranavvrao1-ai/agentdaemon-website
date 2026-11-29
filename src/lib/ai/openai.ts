import type { AIProvider, ChatMessage, GenerateOptions, ProviderResponse } from "./provider";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";

  private get apiKey(): string {
    const key = process.env.AI_API_KEY;
    if (!key) throw new Error("AI_API_KEY is not set");
    return key;
  }

  private get model(): string {
    return process.env.AI_MODEL ?? "gpt-4o-mini";
  }

  async generateResponse(
    messages: ChatMessage[],
    options?: GenerateOptions,
  ): Promise<ProviderResponse> {
    const model = options?.model ?? this.model;

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1024,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`OpenAI API error (${res.status}): ${body}`);
    }

    const data = await res.json();
    const choice = data.choices?.[0];

    return {
      content: choice?.message?.content?.trim() ?? "",
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          }
        : undefined,
    };
  }
}
