import { HutkoCallbackProxy } from "@/lib/hutkoCallbackProxy";

export async function POST(request: Request): Promise<Response> {
  return new HutkoCallbackProxy().forward(request);
}
