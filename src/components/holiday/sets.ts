import type { CSSProperties } from "react";
import type { HolidaySet } from "@/lib/holidaySets";
import photo5814 from "./assets/5814.webp";
import photo5815 from "./assets/5815.webp";
import photo5803 from "./assets/5803.webp";
import photo5810 from "./assets/5810.webp";
import photo5823 from "./assets/5823.webp";
import photo5825 from "./assets/5825.webp";
import photo5834 from "./assets/5834.webp";
import photo5842 from "./assets/5842.webp";
import photo5844 from "./assets/5844.webp";
import photo5846 from "./assets/5846.webp";
import photo5878 from "./assets/5878.webp";
import photo5880 from "./assets/5880.webp";
import photo5890 from "./assets/5890.webp";
import photo5901 from "./assets/5901.webp";
import photo5904 from "./assets/5904.webp";
import photo5908 from "./assets/5908.webp";
import photo5959 from "./assets/5959.webp";
import photo5967 from "./assets/5967.webp";
import photo5969 from "./assets/5969.webp";
import photo5971 from "./assets/5971.webp";
import photo5979 from "./assets/5979.webp";
import photo5993 from "./assets/5993.webp";
import photo5995 from "./assets/5995.webp";
import photo6015 from "./assets/6015.webp";
import photo6032 from "./assets/6032.webp";
import photo6034 from "./assets/6034.webp";

// Alpha bounds in a 1000-unit square, independent of the source resolution.
export const products = {
  5814: { photo: photo5814, bounds: [349, 31, 302, 938] },
  5815: { photo: photo5815, bounds: [375, 18, 250, 964] },
  5803: { photo: photo5803, bounds: [81, 132, 838, 737] },
  5810: { photo: photo5810, bounds: [81, 187, 838, 626] },
  5823: { photo: photo5823, bounds: [330, 79, 340, 841] },
  5825: { photo: photo5825, bounds: [330, 79, 340, 841] },
  5834: { photo: photo5834, bounds: [139, 78, 723, 842] },
  5842: { photo: photo5842, bounds: [350, 26, 300, 940] },
  5844: { photo: photo5844, bounds: [355, 23, 291, 952] },
  5846: { photo: photo5846, bounds: [349, 28, 303, 944] },
  5878: { photo: photo5878, bounds: [350, 29, 300, 942] },
  5880: { photo: photo5880, bounds: [354, 24, 292, 952] },
  5890: { photo: photo5890, bounds: [319, 49, 340, 902] },
  5901: { photo: photo5901, bounds: [378, 25, 244, 950] },
  5904: { photo: photo5904, bounds: [326, 40, 348, 920] },
  5908: { photo: photo5908, bounds: [426, 26, 149, 948] },
  5959: { photo: photo5959, bounds: [350, 23, 301, 945] },
  5967: { photo: photo5967, bounds: [92, 167, 816, 708] },
  5969: { photo: photo5969, bounds: [357, 35, 286, 936] },
  5971: { photo: photo5971, bounds: [326, 22, 348, 950] },
  5979: { photo: photo5979, bounds: [309, 79, 381, 843] },
  5993: { photo: photo5993, bounds: [85, 135, 830, 730] },
  5995: { photo: photo5995, bounds: [376, 23, 248, 954] },
  6015: { photo: photo6015, bounds: [80, 187, 840, 626] },
  6032: { photo: photo6032, bounds: [71, 79, 859, 841] },
  6034: { photo: photo6034, bounds: [321, 79, 276, 841] },
} as const;

export { sets, type HolidaySet, productNames } from "@/lib/holidaySets";

export function palette({ colors }: HolidaySet) {
  return { "--deep": colors[0], "--mid": colors[1], "--light": colors[2] } as CSSProperties;
}
