import { LlmDiscoveryDocument } from "@/lib/llm-discovery";

export const revalidate = 3600;

export function GET(): Response {
  return LlmDiscoveryDocument.response(LlmDiscoveryDocument.concise());
}
