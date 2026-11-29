import type { AIProvider, ChatMessage, GenerateOptions, ProviderResponse } from "./provider";

export class GoogleProvider implements AIProvider {
  readonly name = "google";

  private get apiKey(): string {
    const key = process.env.AI_API_KEY;
    if (!key) throw new Error("AI_API_KEY is not set");
    return key;
  }

  private get model(): string {
    return process.env.AI_MODEL ?? "gemini-2.0-flash";
  }

  async generateResponse(
    messages: ChatMessage[],
    options?: GenerateOptions,
  ): Promise<ProviderResponse> {
    const model = options?.model ?? this.model;

    // Google Gemini uses systemInstruction + contents
    const systemMessage = messages.find((m) => m.role === "system")?.content ?? "";
    const contents = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: systemMessage
            ? { parts: [{ text: systemMessage }] }
            : undefined,
          contents,
          generationConfig: {
            temperature: options?.temperature ?? 0.7,
            maxOutputTokens: options?.maxTokens ?? 1024,
          },
        }),
      },
    );

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Google AI API error (${res.status}): ${body}`);
    }

    const data = await res.json();
    const candidate = data.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text ?? "";

    return {
      content: text.trim(),
      usage: data.usageMetadata
        ? {
            promptTokens: data.usageMetadata.promptTokenCount ?? 0,
            completionTokens: data.usageMetadata.candidatesTokenCount ?? 0,
            totalTokens: data.usageMetadata.totalTokenCount ?? 0,
          }
        : undefined,
    };
  }
}
