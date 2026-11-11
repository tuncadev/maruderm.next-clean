import { getCatalog } from "@/lib/catalog";
import { LlmDiscoveryDocument } from "@/lib/llm-discovery";
import { isMultilingualEnabled } from "@/i18n/config";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const [ukCatalog, ruCatalog] = await Promise.all([
    getCatalog("uk"),
    isMultilingualEnabled() ? getCatalog("ru") : Promise.resolve(null),
  ]);
  return LlmDiscoveryDocument.response(LlmDiscoveryDocument.expanded(ukCatalog, ruCatalog));
}
