import { products, type HolidaySet } from "./sets";
import styles from "./holiday.module.css";

export function ProductShadow() {
  return (
    <radialGradient id="holiday-shadow">
      <stop stopColor="#160613" stopOpacity=".83" />
      <stop offset="1" stopColor="#170313" stopOpacity="0" />
    </radialGradient>
  );
}

export default function Lineup({ set }: { set: HolidaySet }) {
  // Paint the back row first. Bounds exclude transparent padding in the photos.
  return [...set.items]
    .sort((a, b) => a[2] - b[2])
    .map(([id, x, y, height]) => {
      const {
        bounds: [left, top, width, originalHeight],
        photo,
      } = products[id];
      const scale = height / originalHeight;
      return (
        <g key={id} className={styles.arrive}>
          <ellipse
            cx={x}
            cy={y + 2}
            rx={width * scale * 0.8}
            ry="9"
            fill="url(#holiday-shadow)"
            opacity=".68"
          />
          <image
            href={photo.src}
            width={1000 * scale}
            height={1000 * scale}
            x={x - (left + width / 2) * scale}
            y={y - height - top * scale}
          />
        </g>
      );
    });
}
