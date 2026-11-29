import type { AIProvider, ChatMessage, GenerateOptions, ProviderResponse } from "./provider";

export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";

  private get apiKey(): string {
    const key = process.env.AI_API_KEY;
    if (!key) throw new Error("AI_API_KEY is not set");
    return key;
  }

  private get model(): string {
    return process.env.AI_MODEL ?? "claude-sonnet-4-20250514";
  }

  async generateResponse(
    messages: ChatMessage[],
    options?: GenerateOptions,
  ): Promise<ProviderResponse> {
    const model = options?.model ?? this.model;

    // Anthropic uses a separate `system` parameter
    const systemMessage = messages.find((m) => m.role === "system")?.content ?? "";
    const chatMessages = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        system: systemMessage,
        messages: chatMessages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1024,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Anthropic API error (${res.status}): ${body}`);
    }

    const data = await res.json();
    const textBlock = data.content?.find(
      (b: { type: string }) => b.type === "text",
    );

    return {
      content: textBlock?.text?.trim() ?? "",
      usage: data.usage
        ? {
            promptTokens: data.usage.input_tokens,
            completionTokens: data.usage.output_tokens,
            totalTokens: data.usage.input_tokens + data.usage.output_tokens,
          }
        : undefined,
    };
  }
}
