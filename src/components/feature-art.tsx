/**
 * Illustrations for the "For students" and "For companies" panels on the landing page.
 * Same style and colour variables (--ha-*) as the hero. The people sit in the top part
 * (y 30-300) between x=140 and x=500; the panel's own card covers the lower part.
 */
import type { ReactNode } from "react";

type Hair = "bun" | "puff" | "short";

/** A standing person: feet at (x, g). Arms go from the shoulders to the given hand points. */
function Person({
  x,
  g,
  skin,
  hair,
  top,
  bottom = "var(--ha-trousers)",
  handL,
  handR,
  collar,
  children,
}: {
  x: number;
  g: number;
  skin: string;
  hair: Hair;
  top: string;
  bottom?: string;
  handL: [number, number];
  handR: [number, number];
  collar?: string;
  children?: ReactNode;
}) {
  const hy = g - 164;
  return (
    <g>
      <rect x={x - 15} y={g - 70} width="13" height="66" rx="5" fill={bottom} />
      <rect x={x + 2} y={g - 70} width="13" height="66" rx="5" fill={bottom} />
      <rect x={x - 21} y={g - 8} width="21" height="8" rx="4" fill="var(--ha-shoe)" />
      <rect x={x} y={g - 8} width="21" height="8" rx="4" fill="var(--ha-shoe)" />
      <path d={`M${x - 31} ${g - 62}C${x - 31} ${g - 118} ${x - 17} ${g - 134} ${x} ${g - 134}C${x + 17} ${g - 134} ${x + 31} ${g - 118} ${x + 31} ${g - 62}Z`} fill={top} />
      {collar && <path d={`M${x - 8} ${g - 132}L${x} ${g - 106}L${x + 8} ${g - 132}Z`} fill={collar} />}
      <rect x={x - 6} y={g - 152} width="12" height="20" rx="5" fill={skin} />
      <circle cx={x} cy={hy} r="19" fill={skin} />
      {hair === "bun" && <circle cx={x} cy={hy - 26} r="10" fill="var(--ha-hair)" />}
      {hair === "puff" && <circle cx={x} cy={hy - 24} r="14" fill="var(--ha-hair)" />}
      <path
        d={`M${x - 19} ${hy + 2}C${x - 21} ${hy - 16} ${x - 11} ${hy - 21} ${x} ${hy - 21}C${x + 11} ${hy - 21} ${x + 21} ${hy - 16} ${x + 19} ${hy + 2}C${x + 15} ${hy - 8} ${x + 8} ${hy - 11} ${x} ${hy - 11}C${x - 8} ${hy - 11} ${x - 15} ${hy - 8} ${x - 19} ${hy + 2}Z`}
        fill="var(--ha-hair)"
      />
      {hair === "short" && <rect x={x - 19} y={hy - 14} width="38" height="8" rx="4" fill="var(--ha-hair)" />}
      <circle cx={x - 7} cy={hy + 2} r="1.7" fill="var(--ha-face)" />
      <circle cx={x + 7} cy={hy + 2} r="1.7" fill="var(--ha-face)" />
      <path d={`M${x - 6} ${hy + 10}Q${x} ${hy + 14} ${x + 6} ${hy + 10}`} fill="none" stroke="var(--ha-face)" strokeWidth="1.7" strokeLinecap="round" />
      <path d={`M${x - 24} ${g - 124}L${handL[0]} ${handL[1]}`} stroke={top} strokeWidth="12" strokeLinecap="round" />
      <path d={`M${x + 24} ${g - 124}L${handR[0]} ${handR[1]}`} stroke={top} strokeWidth="12" strokeLinecap="round" />
      {children}
      <circle cx={handL[0]} cy={handL[1]} r="6" fill={skin} />
      <circle cx={handR[0]} cy={handR[1]} r="6" fill={skin} />
    </g>
  );
}

/** Sky, sun, clouds and hills; the ground fills everything below y=300. */
function Scene({ id, children }: { id: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 640 560" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false" className="lp-art-svg">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ha-sky-top)" />
          <stop offset="1" stopColor="var(--ha-sky-bottom)" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0B2E13" floodOpacity="0.16" />
        </filter>
      </defs>
      <rect width="640" height="600" fill={`url(#${id}-sky)`} />
      <g fill="var(--ha-cloud)">
        <rect x="70" y="58" width="84" height="20" rx="10" />
        <rect x="94" y="47" width="40" height="24" rx="12" />
        <rect x="470" y="36" width="64" height="16" rx="8" />
      </g>
      <path d="M0 236C110 206 220 214 330 234C440 254 540 214 640 222V600H0Z" fill="var(--ha-hill-1)" />
      <path d="M0 276C130 254 250 268 360 284C470 300 570 266 640 274V600H0Z" fill="var(--ha-hill-2)" />
      <path d="M0 302C170 290 460 292 640 304V600H0Z" fill="var(--ha-ground)" />
      {children}
    </svg>
  );
}

function CompanyTile({ x, y, logo, label, id, checked }: { x: number; y: number; logo: string; label: string; id: string; checked?: boolean }) {
  return (
    <g>
      <g filter={`url(#${id}-shadow)`}>
        <rect x={x - 34} y={y - 22} width="68" height="44" rx="8" fill="var(--ha-card)" />
      </g>
      <rect x={x - 26} y={y - 13} width="20" height="20" rx="5" fill={logo} />
      <text x={x - 16} y={y + 1} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      <rect x={x - 1} y={y - 10} width="25" height="3.5" rx="1.75" fill="var(--ha-line)" />
      <rect x={x - 1} y={y - 3} width="17" height="3.5" rx="1.75" fill="var(--ha-line)" />
      <rect x={x - 26} y={y + 11} width="50" height="3.5" rx="1.75" fill="var(--ha-line)" />
      {checked && (
        <g>
          <circle cx={x + 32} cy={y - 20} r="10" fill="var(--ha-green)" />
          <path d={`M${x + 27} ${y - 20}l3.5 3.5l6-7`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}

/** A student sends one profile from her phone to three companies at once. */
export function StudentArt() {
  const id = "sa";
  return (
    <Scene id={id}>
      {/* far trees */}
      <circle cx="132" cy="252" r="20" fill="var(--ha-green-soft)" />
      <rect x="129" y="262" width="6" height="30" rx="3" fill="var(--ha-desk)" />
      {/* routes from the phone to each company */}
      <g fill="none" stroke="var(--ha-trail)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 9">
        <path d="M268 152C310 110 340 96 372 96" />
        <path d="M268 160C320 160 360 168 404 172" />
        <path d="M268 168C310 210 340 240 372 246" />
      </g>
      <CompanyTile id={id} x={406} y={96} logo="var(--ha-blazer)" label="IS" checked />
      <CompanyTile id={id} x={438} y={172} logo="var(--ha-green)" label="AD" />
      <CompanyTile id={id} x={406} y={246} logo="#4F7A8C" label="KN" />
      {/* the student, holding her phone */}
      <Person x={232} g={300} skin="var(--ha-skin-1)" hair="puff" top="var(--ha-green)" handL={[246, 182]} handR={[266, 182]} collar="var(--ha-green-dark)">
        {/* backpack strap */}
        <path d="M212 170L224 236" stroke="var(--ha-green-dark)" strokeWidth="5" strokeLinecap="round" />
        <rect x="246" y="146" width="22" height="38" rx="5" fill="var(--ha-blazer)" />
        <rect x="249" y="150" width="16" height="28" rx="3" fill="var(--ha-green-soft)" />
        <path d="M253 164l3 3l5-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Person>
    </Scene>
  );
}

/** A recruiter and a student shake hands: the internship is agreed. */
export function CompanyArt() {
  const id = "ca";
  return (
    <Scene id={id}>
      {/* office building */}
      <g>
        <rect x="452" y="134" width="96" height="166" rx="6" fill="var(--ha-office)" />
        <g fill="var(--ha-window)">
          {[0, 1, 2, 3, 4].map((r) =>
            [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={466 + c * 26} y={150 + r * 28} width="16" height="16" rx="2" />),
          )}
        </g>
        <rect x="488" y="272" width="24" height="28" rx="3" fill="var(--ha-desk)" />
      </g>
      {/* tree */}
      <circle cx="146" cy="236" r="26" fill="var(--ha-green-soft)" />
      <circle cx="166" cy="250" r="18" fill="var(--ha-green)" />
      <rect x="149" y="252" width="7" height="46" rx="3" fill="var(--ha-desk)" />
      {/* approval badge */}
      <g filter={`url(#${id}-shadow)`}>
        <circle cx="322" cy="84" r="28" fill="var(--ha-green)" />
      </g>
      <path d="M309 84l9 9l16-18" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="var(--ha-sun)">
        <circle cx="278" cy="70" r="4" />
        <circle cx="366" cy="62" r="3" />
        <circle cx="372" cy="104" r="4" />
        <circle cx="272" cy="108" r="3" />
      </g>
      {/* recruiter (left) and student (right) shaking hands */}
      <Person x={270} g={300} skin="var(--ha-skin-2)" hair="bun" top="var(--ha-blazer)" collar="var(--ha-shirt)" handL={[244, 226]} handR={[316, 206]}>
        <rect x="226" y="210" width="16" height="22" rx="3" fill="var(--ha-card)" />
      </Person>
      <Person x={374} g={300} skin="var(--ha-skin-1)" hair="short" top="var(--ha-green)" collar="var(--ha-green-dark)" handL={[326, 206]} handR={[402, 228]} />
    </Scene>
  );
}
