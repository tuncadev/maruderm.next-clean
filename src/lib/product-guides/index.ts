import type { ProductDecisionContent } from "@/lib/product-decision-content";
import { guides as cleansers } from "./cleansers";
import { guides as creams } from "./creams";
import { guides as eyes } from "./eyes";

export const additionalProductGuides: ProductDecisionContent[] = [
  ...cleansers,
  ...creams,
  ...eyes,
];
