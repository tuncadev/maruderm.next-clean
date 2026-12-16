import { useEffect, useRef, type ReactNode } from "react";
import { createSnow } from "./snow";
import styles from "./holiday.module.css";

type Props = {
  label: string;
  playing: boolean;
  reduced: boolean;
  children: ReactNode;
};

export default function Globe({ label, playing, reduced, children }: Props) {
  const back = useRef<SVGGElement>(null);
  const front = useRef<SVGGElement>(null);
  const snow = useRef<ReturnType<typeof createSnow> | null>(null);

  useEffect(() => {
    const effect = createSnow(back.current!, front.current!);
    snow.current = effect;
    return () => {
      effect.dispose();
      snow.current = null;
    };
  }, []);
  useEffect(() => {
    snow.current?.play(playing && !reduced);
  }, [playing, reduced]);

  return (
    <button
      type="button"
      className={styles.scene}
      aria-label={label}
      disabled={reduced}
      onClick={() => snow.current?.shake()}
    >
      <svg className={styles.globe} viewBox="0 0 600 560" fill="none" aria-hidden="true">
        <defs>
          <clipPath id="holiday-dome">
            <circle cx="300" cy="272" r="260" />
          </clipPath>
          <radialGradient id="holiday-crystal" cx=".48" cy=".56" r=".57">
            <stop stopColor="white" stopOpacity=".19" />
            <stop offset=".66" stopColor="white" stopOpacity=".04" />
            <stop offset=".8" stopColor="white" stopOpacity=".10" />
            <stop offset=".89" stopColor="white" stopOpacity=".32" />
            <stop offset=".92" stopColor="white" stopOpacity=".09" />
            <stop offset="1" stopColor="white" stopOpacity=".62" />
          </radialGradient>
          <linearGradient id="holiday-rim" x2=".28" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".26" stopColor="#fff" stopOpacity=".24" />
            <stop offset=".55" stopColor="#fff" stopOpacity=".8" />
            <stop offset="1" stopColor="#ffffed" stopOpacity=".16" />
          </linearGradient>
          <linearGradient id="holiday-brass">
            <stop stopColor="#653c19" />
            <stop offset=".04" stopColor="#d5964c" />
            <stop offset=".12" stopColor="#ffefae" />
            <stop offset=".25" stopColor="#b07433" />
            <stop offset=".45" stopColor="#f5d892" />
            <stop offset=".6" stopColor="#fff6cc" />
            <stop offset=".75" stopColor="#db9c4b" />
            <stop offset=".89" stopColor="#8d5a23" />
            <stop offset=".96" stopColor="#edcc88" />
            <stop offset="1" stopColor="#65391d" />
          </linearGradient>
          <linearGradient id="holiday-enamel">
            <stop className={styles.deep} />
            <stop offset=".24" className={styles.mid} />
            <stop offset=".48" className={styles.deep} />
            <stop offset=".85" className={styles.mid} />
            <stop offset="1" className={styles.deep} />
          </linearGradient>
          <linearGradient id="holiday-ice" x2=".1" y2="1">
            <stop stopColor="#ffe4ce" />
            <stop offset=".42" stopColor="#fffdf0" />
            <stop offset="1" stopColor="#dbc8bb" />
          </linearGradient>
          <radialGradient id="holiday-shadow">
            <stop stopColor="#160613" stopOpacity=".83" />
            <stop offset="1" stopColor="#170313" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="holiday-shine" x1="0" y1="1" x2="1" y2=".2">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".48" stopColor="white" stopOpacity=".72" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <path
            id="holiday-glint"
            fill="#fff9d6"
            d="M0-15Q1.3-1.3 11 0Q1.3 1.3 0 15Q-1.3 1.3-11 0Q-1.3-1.3 0-15"
          />
          <path
            id="holiday-fir"
            d="M0 0 -9 29 -5 27 -17 49 -10 46 -24 70 -14 66 -30 96 -4 90 -4 105 4 105 4 90 30 96 14 66 24 70 10 46 17 49 5 27 9 29Z"
          />
        </defs>
        <ellipse cx="302" cy="513" rx="298" ry="46" fill="url(#holiday-shadow)" />
        <g clipPath="url(#holiday-dome)">
          <circle cx="300" cy="272" r="260" fill="url(#holiday-crystal)" />
          <g fill="#fff2da" opacity=".32">
            <use href="#holiday-fir" transform="translate(82 237) scale(1.6)" />
            <use href="#holiday-fir" transform="translate(120 311) scale(.98)" />
            <use href="#holiday-fir" transform="translate(461 261) scale(1.4)" />
            <use href="#holiday-fir" transform="translate(512 200) scale(1.86)" />
          </g>
          <path fill="#fff4df" opacity=".6" d="M28 334Q144 401 255 380T579 326V480H28Z" />
          <path fill="#fff9ef" d="M28 345Q130 376 260 402T573 360V475H28Z" />
          <g ref={back} fill="white"></g>
        </g>
        <circle cx="300" cy="272" r="260" stroke="url(#holiday-rim)" strokeWidth="2" />
        <path
          fill="url(#holiday-shine)"
          opacity=".83"
          d="M60 252C62 137 169 32 296 26C168 59 101 137 60 252Z"
        />
        <path
          d="M108 128Q152 65 230 42M48 293Q47 337 78 389M412 43Q518 91 545 212"
          stroke="url(#holiday-rim)"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".64"
        />
        <path fill="url(#holiday-shine)" opacity=".62" d="M538 193Q588 357 435 472Q533 363 538 193Z" />
        <path fill="url(#holiday-brass)" d="M88 486Q300 529 512 486L518 500C521 549 79 549 82 500Z" />
        <path fill="url(#holiday-enamel)" d="M98 438H502L512 489C512 535 88 535 88 489Z" />
        <path
          d="M88 487C88 529 512 529 512 487M93 477C93 518 507 518 507 477"
          stroke="url(#holiday-brass)"
          strokeWidth="1.3"
        />
        <path fill="url(#holiday-brass)" d="M87 440H513V452C513 499 87 499 87 452Z" />
        <ellipse
          cx="300"
          cy="440"
          rx="214"
          ry="36"
          fill="url(#holiday-ice)"
          stroke="url(#holiday-brass)"
          strokeWidth="3"
        />
        <ellipse cx="300" cy="439" rx="204" ry="31" stroke="#fff6d8" strokeWidth="1.5" />
        {children}
        <g ref={front} className={styles.frontSnow} fill="white" clipPath="url(#holiday-dome)"></g>
        <g className={styles.stars}>
          <use href="#holiday-glint" transform="translate(113 104) scale(1.45)" />
          <use href="#holiday-glint" transform="translate(158 142) scale(.6)" />
          <use href="#holiday-glint" transform="translate(376 108) scale(.88)" />
          <use href="#holiday-glint" transform="translate(341 67) scale(.45)" />
          <use href="#holiday-glint" transform="translate(534 159) scale(1.48)" />
          <use href="#holiday-glint" transform="translate(560 127) scale(.65)" />
          <use href="#holiday-glint" transform="translate(57 353) scale(1.12)" />
          <use href="#holiday-glint" transform="translate(497 458) scale(.9)" />
        </g>
        <g transform="translate(300 497)">
          <path d="M-48 0H-12M12 0H48" stroke="url(#holiday-brass)" />
          <use href="#holiday-glint" transform="scale(.68)" />
          <use href="#holiday-glint" transform="translate(-56 0) scale(.26)" />
          <use href="#holiday-glint" transform="translate(56 0) scale(.26)" />
        </g>
      </svg>
    </button>
  );
}
