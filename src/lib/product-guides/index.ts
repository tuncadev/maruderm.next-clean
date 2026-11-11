import type { ProductDecisionContent } from "@/lib/product-decision-content";
import { guides as cleansers } from "./cleansers";
import { guides as conditioners } from "./conditioners";
import { guides as creams } from "./creams";
import { guides as eyes } from "./eyes";
import { guides as face_masks } from "./face_masks";
import { guides as peelings } from "./peelings";

export const additionalProductGuides: ProductDecisionContent[] = [
  ...cleansers,
  ...conditioners,
  ...creams,
  ...eyes,
  ...face_masks,
  ...peelings,
];
