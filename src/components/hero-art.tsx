/**
 * Landing illustration: a student sends applications from her laptop; they travel to a
 * company recruiter who reviews a profile on a tablet. Rolling hills behind (Rwanda's
 * "thousand hills"). Pure SVG, so it is sharp at any size; colours come from CSS
 * variables (--ha-*) so dark mode can restyle it. The main figures sit between x=150 and
 * x=570 so phones (which crop the sides) still show both people.
 */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 720 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ha-sky-top)" />
          <stop offset="1" stopColor="var(--ha-sky-bottom)" />
        </linearGradient>
        <filter id="ha-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0B2E13" floodOpacity="0.16" />
        </filter>
      </defs>

      {/* Sky, sun and clouds */}
      <rect width="720" height="400" fill="url(#ha-sky)" />
      <circle cx="604" cy="88" r="40" fill="var(--ha-sun)" />
      <g fill="var(--ha-cloud)">
        <rect x="96" y="70" width="92" height="22" rx="11" />
        <rect x="122" y="58" width="44" height="26" rx="13" />
        <rect x="392" y="44" width="70" height="18" rx="9" />
        <rect x="410" y="34" width="34" height="20" rx="10" />
      </g>

      {/* Hills, back to front, with a small skyline on the far hill */}
      <path d="M0 238C110 196 214 206 330 232C446 258 560 196 720 214V400H0Z" fill="var(--ha-hill-1)" />
      <g fill="var(--ha-city)">
        <rect x="58" y="206" width="14" height="22" rx="2" />
        <rect x="76" y="194" width="16" height="34" rx="2" />
        <rect x="96" y="210" width="12" height="18" rx="2" />
        <rect x="604" y="190" width="12" height="26" rx="2" />
        <rect x="620" y="180" width="16" height="36" rx="2" />
        <rect x="640" y="198" width="12" height="18" rx="2" />
      </g>
      <path d="M0 286C136 252 262 272 384 292C506 312 622 262 720 276V400H0Z" fill="var(--ha-hill-2)" />
      <path d="M0 332C190 314 510 318 720 334V400H0Z" fill="var(--ha-ground)" />

      {/* Path the applications travel along */}
      <path
        d="M300 226C330 150 392 112 452 140"
        fill="none"
        stroke="var(--ha-trail)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="2 9"
      />

      {/* Application cards in flight */}
      <g filter="url(#ha-shadow)">
        <g transform="translate(318 168) rotate(-20)">
          <rect x="-20" y="-14" width="40" height="28" rx="5" fill="var(--ha-card)" />
          <circle cx="-9" cy="-3" r="5" fill="var(--ha-green-soft)" />
          <rect x="0" y="-6" width="14" height="3" rx="1.5" fill="var(--ha-line)" />
          <rect x="0" y="0" width="10" height="3" rx="1.5" fill="var(--ha-line)" />
          <rect x="-14" y="6" width="28" height="3" rx="1.5" fill="var(--ha-line)" />
        </g>
        <g transform="translate(372 128) rotate(-8)">
          <rect x="-22" y="-15" width="44" height="30" rx="5" fill="var(--ha-card)" />
          <circle cx="-10" cy="-3" r="6" fill="var(--ha-green-soft)" />
          <rect x="0" y="-7" width="15" height="3" rx="1.5" fill="var(--ha-line)" />
          <rect x="0" y="-1" width="11" height="3" rx="1.5" fill="var(--ha-line)" />
          <rect x="-16" y="7" width="32" height="3" rx="1.5" fill="var(--ha-line)" />
        </g>
        {/* Paper plane: "send" */}
        <g transform="translate(424 116) rotate(12)">
          <path d="M-16 0L16 -11L6 12L0 4Z" fill="var(--ha-card)" />
          <path d="M0 4L16 -11L-2 2Z" fill="var(--ha-plane-fold)" />
        </g>
      </g>

      {/* Student at her desk */}
      <g>
        {/* chair back */}
        <rect x="236" y="214" width="68" height="64" rx="14" fill="var(--ha-chair)" />
        {/* body (green hoodie) */}
        <path d="M228 280C228 242 246 228 270 228C294 228 312 242 312 280Z" fill="var(--ha-green)" />
        <path d="M262 228L270 240L278 228Z" fill="var(--ha-green-dark)" />
        {/* neck and head */}
        <rect x="263" y="210" width="14" height="20" rx="6" fill="var(--ha-skin-1)" />
        <circle cx="270" cy="198" r="21" fill="var(--ha-skin-1)" />
        {/* hair: puff */}
        <circle cx="270" cy="172" r="14" fill="var(--ha-hair)" />
        <path d="M249 199C247 181 258 175 270 175C282 175 293 181 291 199C287 190 279 186 270 186C261 186 253 190 249 199Z" fill="var(--ha-hair)" />
        {/* face */}
        <circle cx="263" cy="200" r="1.8" fill="var(--ha-face)" />
        <circle cx="277" cy="200" r="1.8" fill="var(--ha-face)" />
        <path d="M264 208Q270 212 276 208" fill="none" stroke="var(--ha-face)" strokeWidth="1.8" strokeLinecap="round" />
        {/* arms reaching to the keyboard */}
        <path d="M240 248L252 270" stroke="var(--ha-green)" strokeWidth="14" strokeLinecap="round" />
        <path d="M300 248L288 270" stroke="var(--ha-green)" strokeWidth="14" strokeLinecap="round" />
        <circle cx="254" cy="272" r="6" fill="var(--ha-skin-1)" />
        <circle cx="286" cy="272" r="6" fill="var(--ha-skin-1)" />
        {/* laptop (we see its lid) */}
        <rect x="234" y="238" width="72" height="40" rx="5" fill="var(--ha-laptop)" />
        <circle cx="270" cy="257" r="6" fill="var(--ha-laptop-logo)" />
        <rect x="224" y="277" width="92" height="5" rx="2.5" fill="var(--ha-laptop-base)" />
        {/* desk, mug */}
        <rect x="176" y="282" width="188" height="10" rx="3" fill="var(--ha-desk)" />
        <rect x="188" y="292" width="8" height="44" rx="2" fill="var(--ha-desk)" />
        <rect x="344" y="292" width="8" height="44" rx="2" fill="var(--ha-desk)" />
        <rect x="326" y="264" width="16" height="18" rx="3" fill="var(--ha-card)" />
        <path d="M342 268a5 5 0 0 1 0 10" fill="none" stroke="var(--ha-card)" strokeWidth="3" />
        {/* plant */}
        <path d="M198 282c-2-16 4-26 10-30c-2 10 0 20-4 30z" fill="var(--ha-green-soft)" />
        <path d="M206 282c4-14 12-20 18-20c-4 8-8 16-14 20z" fill="var(--ha-green)" />
        <rect x="196" y="270" width="16" height="12" rx="3" fill="var(--ha-pot)" />
      </g>

      {/* Recruiter reviewing a profile */}
      <g>
        {/* legs and shoes */}
        <rect x="472" y="262" width="13" height="70" rx="5" fill="var(--ha-trousers)" />
        <rect x="489" y="262" width="13" height="70" rx="5" fill="var(--ha-trousers)" />
        <rect x="466" y="328" width="21" height="8" rx="4" fill="var(--ha-shoe)" />
        <rect x="487" y="328" width="21" height="8" rx="4" fill="var(--ha-shoe)" />
        {/* body (blazer over a light top) */}
        <path d="M454 270C454 212 468 196 487 196C506 196 520 212 520 270Z" fill="var(--ha-blazer)" />
        <path d="M479 198L487 226L495 198Z" fill="var(--ha-shirt)" />
        {/* neck, head, hair bun */}
        <rect x="481" y="178" width="12" height="20" rx="5" fill="var(--ha-skin-2)" />
        <circle cx="487" cy="166" r="19" fill="var(--ha-skin-2)" />
        <circle cx="487" cy="140" r="10" fill="var(--ha-hair)" />
        <path d="M468 168C466 150 476 145 487 145C498 145 508 150 506 168C502 158 495 155 487 155C479 155 472 158 468 168Z" fill="var(--ha-hair)" />
        <circle cx="480" cy="168" r="1.7" fill="var(--ha-face)" />
        <circle cx="494" cy="168" r="1.7" fill="var(--ha-face)" />
        <path d="M481 176Q487 180 493 176" fill="none" stroke="var(--ha-face)" strokeWidth="1.7" strokeLinecap="round" />
        {/* tablet with a profile and a green check */}
        <path d="M462 212L452 236" stroke="var(--ha-blazer)" strokeWidth="12" strokeLinecap="round" />
        <g filter="url(#ha-shadow)">
          <rect x="446" y="216" width="58" height="42" rx="6" fill="var(--ha-card)" />
        </g>
        <circle cx="461" cy="231" r="7" fill="var(--ha-green-soft)" />
        <rect x="472" y="226" width="22" height="3.5" rx="1.75" fill="var(--ha-line)" />
        <rect x="472" y="233" width="15" height="3.5" rx="1.75" fill="var(--ha-line)" />
        <rect x="454" y="244" width="30" height="3.5" rx="1.75" fill="var(--ha-line)" />
        <circle cx="500" cy="218" r="10" fill="var(--ha-green)" />
        <path d="M495 218l3.5 3.5l6-7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {/* hand holding the tablet */}
        <path d="M512 212L502 236" stroke="var(--ha-blazer)" strokeWidth="12" strokeLinecap="round" />
        {/* thumbs over the tablet's edges */}
        <rect x="443" y="230" width="9" height="13" rx="4.5" fill="var(--ha-skin-2)" />
        <rect x="498" y="232" width="9" height="13" rx="4.5" fill="var(--ha-skin-2)" />
      </g>
    </svg>
  );
}
