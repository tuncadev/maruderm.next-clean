// The four tiers and ornaments match the rope drop-in illustration.
function bough(y: number, width: number, height: number, fill: string) {
  const right = 110 + width / 2;
  const base = y + height;
  const control = y + height * 0.65;
  let d = `M110 ${y} Q${110 + width * 0.18} ${control} ${right} ${base}`;
  for (let i = 1; i <= 6; i++) {
    const x = right - (width / 6) * i;
    d += ` Q${x + width / 12} ${base - 16} ${x} ${base + (i === 6 ? 0 : 3)}`;
  }
  return <path d={`${d} Q${110 - width * 0.18} ${control} 110 ${y}Z`} fill={fill} />;
}

function ornament(x: number, y: number, color: string, r = 9) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-r - 8}v8`} stroke="#d9b36a" strokeWidth="1.5" />
      <circle r={r} fill={color} />
      <circle cx={-r / 3} cy={-r / 3} r={r / 3.5} fill="#fff" opacity=".65" />
    </g>
  );
}

export default function Fir() {
  return (
    <svg viewBox="0 0 220 300" aria-hidden="true">
      {bough(166, 214, 92, "#123d30")}
      {bough(112, 180, 90, "#174b3a")}
      {bough(62, 140, 84, "#1f5c46")}
      {bough(20, 98, 74, "#286d52")}
      <path
        d="M52 232 Q108 262 178 224M66 174 Q112 196 164 164M80 118 Q112 134 144 108"
        fill="none"
        stroke="#f0d28a"
        strokeWidth="2.5"
        strokeDasharray="1 9"
        strokeLinecap="round"
      />
      {ornament(58, 252, "#c8324a", 11)}
      {ornament(166, 248, "#7647e9", 11)}
      {ornament(112, 232, "#f3e9d8")}
      {ornament(74, 188, "#f0b94a")}
      {ornament(146, 180, "#c8324a")}
      {ornament(100, 138, "#bdeff7", 8)}
      {ornament(130, 100, "#ffd6ee", 8)}
      <path
        d="M110 2l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z"
        fill="#f0b94a"
        stroke="#fff3cf"
        strokeWidth="1.5"
      />
      <path d="M84 258h52l-7 36q-19 8-38 0z" fill="#b8946a" />
      <path d="M86 268q24 9 48 0" fill="none" stroke="#c8324a" strokeWidth="6" />
      <path d="M110 273l-12 16M110 273l12 16" stroke="#c8324a" strokeWidth="3" fill="none" />
    </svg>
  );
}
