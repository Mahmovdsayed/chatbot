import {
  convertToModelMessages,
  extractReasoningMiddleware,
  streamText,
  UIMessage,
  wrapLanguageModel,
} from "ai";
import { createOllama } from "ollama-ai-provider-v2";

const ollama = createOllama({
  baseURL: "http://localhost:11434/api",
});

// export const maxDuration = 30;

export async function POST(req: Request) {
  const {
    messages,
  }: {
    messages: UIMessage[];
    model: string;
  } = await req.json();

  const model = wrapLanguageModel({
    model: ollama("deepseek-r1:7b"),
    middleware: extractReasoningMiddleware({ tagName: "think" }),
  });

  const result = streamText({
    model,
    messages: convertToModelMessages(messages),
    system: "You are a helpful assistant",
    providerOptions: {
      ollama: {
        think: true,
        stream: true,
      },
    },
  });

  return result.toUIMessageStreamResponse({
    sendSources: true,
    sendReasoning: true,
  });
}
