import React from 'react';

export function HeroCommunityIllustration({ className = 'w-full h-auto' }) {
  return (
    <svg
      viewBox="0 0 640 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Illustration of senior citizens enjoying a safe group outing with a verified caretaker"
    >
      <rect width="640" height="460" rx="32" fill="#EFF6F4" />
      {/* Sun & soft hills */}
      <circle cx="520" cy="96" r="46" fill="#E8B86D" fillOpacity="0.45" />
      <circle cx="520" cy="96" r="30" fill="#E8B86D" />
      <path d="M0 330C120 270 250 285 380 325C490 358 565 320 640 295V460H0V330Z" fill="#D9EAE5" />
      <path d="M0 375C160 340 310 360 470 385C550 398 605 375 640 365V460H0V375Z" fill="#77A99A" fillOpacity="0.35" />

      {/* Park Trees */}
      <rect x="74" y="210" width="14" height="90" rx="7" fill="#57897A" />
      <circle cx="81" cy="185" r="42" fill="#77A99A" />
      <circle cx="55" cy="202" r="28" fill="#2F6B5F" fillOpacity="0.8" />

      <rect x="545" y="198" width="14" height="95" rx="7" fill="#57897A" />
      <circle cx="552" cy="175" r="44" fill="#77A99A" />
      <circle cx="576" cy="195" r="26" fill="#2F6B5F" fillOpacity="0.75" />

      {/* Cozy Park Bench & Pathway */}
      <path d="M110 410C220 380 400 382 540 415" stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" strokeDasharray="1 0" opacity="0.7" />

      {/* Senior Woman (Left) */}
      <g transform="translate(155, 210)">
        <circle cx="42" cy="36" r="24" fill="#F3D299" />
        {/* Hair bun */}
        <circle cx="42" cy="22" r="14" fill="#E2E8F0" />
        <circle cx="42" cy="38" r="20" fill="#FAD7B8" />
        <path d="M26 30C28 20 56 20 58 30" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" />
        {/* Glasses */}
        <circle cx="34" cy="39" r="5" stroke="#25352F" strokeWidth="2" />
        <circle cx="50" cy="39" r="5" stroke="#25352F" strokeWidth="2" />
        <line x1="39" y1="39" x2="45" y2="39" stroke="#25352F" strokeWidth="2" />
        {/* Smile */}
        <path d="M36 48C40 52 44 52 48 48" stroke="#25352F" strokeWidth="2.2" strokeLinecap="round" />
        {/* Kurta/Shawl */}
        <path d="M16 74C16 62 28 58 42 58C56 58 68 62 68 74L74 148H10L16 74Z" fill="#2F6B5F" />
        <path d="M18 72L66 96L64 114L14 88Z" fill="#E8B86D" />
        {/* Walking stick */}
        <line x1="76" y1="98" x2="82" y2="164" stroke="#8B5E3C" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 98C76 91 86 91 86 98" stroke="#8B5E3C" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Senior Man (Center) */}
      <g transform="translate(268, 195)">
        <circle cx="46" cy="38" r="22" fill="#FAD7B8" />
        <path d="M26 30C30 16 62 16 66 30" fill="#E2E8F0" />
        <path d="M36 47C42 52 50 52 56 47" stroke="#25352F" strokeWidth="2.2" strokeLinecap="round" />
        {/* Sweater vest */}
        <path d="M18 74C18 62 32 58 46 58C60 58 74 62 74 74L78 158H14L18 74Z" fill="#E8B86D" />
        <path d="M34 58L46 76L58 58" fill="#FFFFFF" />
        <rect x="24" y="156" width="16" height="22" rx="6" fill="#25352F" />
        <rect x="52" y="156" width="16" height="22" rx="6" fill="#25352F" />
      </g>

      {/* Verified Caretaker (Right) */}
      <g transform="translate(382, 198)">
        <circle cx="44" cy="36" r="21" fill="#F5CBA7" />
        <path d="M23 32C25 14 63 14 65 32" fill="#25352F" />
        <path d="M37 44C41 48 47 48 51 44" stroke="#25352F" strokeWidth="2.2" strokeLinecap="round" />
        {/* Caretaker Coat with Badge */}
        <path d="M16 70C16 60 30 56 44 56C58 56 72 60 72 70L76 155H12L16 70Z" fill="#FFFFFF" stroke="#77A99A" strokeWidth="3" />
        <rect x="48" y="82" width="18" height="22" rx="4" fill="#2F6B5F" />
        <circle cx="57" cy="91" r="4" fill="#E8B86D" />
        {/* Tablet / Clipboard */}
        <rect x="6" y="96" width="24" height="32" rx="4" fill="#2F6B5F" />
        <rect x="10" y="102" width="16" height="3" rx="1.5" fill="#FFFFFF" />
        <rect x="10" y="108" width="12" height="3" rx="1.5" fill="#D9EAE5" />
      </g>

      {/* Floating UI Trust Badges */}
      <g transform="translate(44, 52)">
        <rect width="176" height="58" rx="16" fill="#FFFFFF" filter="drop-shadow(0 6px 14px rgba(37,53,47,0.08))" />
        <circle cx="30" cy="29" r="15" fill="#D9EAE5" />
        <path d="M24 29L28 33L37 24" stroke="#2F6B5F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="54" y="25" fill="#25352F" fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif">Verified Caretakers</text>
        <text x="54" y="42" fill="#53675F" fontSize="11" fontFamily="Inter, sans-serif">First-Aid & ID Checked</text>
      </g>

      <g transform="translate(404, 344)">
        <rect width="196" height="62" rx="16" fill="#FFFFFF" filter="drop-shadow(0 6px 14px rgba(37,53,47,0.08))" />
        <circle cx="32" cy="31" r="15" fill="#FCEAEA" />
        <text x="32" y="36" textAnchor="middle" fill="#DC4545" fontSize="11" fontWeight="800" fontFamily="Inter, sans-serif">SOS</text>
        <text x="56" y="27" fill="#25352F" fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif">Door-to-Door Pickup</text>
        <text x="56" y="44" fill="#53675F" fontSize="11" fontFamily="Inter, sans-serif">Live Family Updates</text>
      </g>
    </svg>
  );
}

const ACTIVITY_THEMES = {
  temple: { bg: '#FDF4E3', accent: '#E8B86D', primary: '#2F6B5F', label: 'Temple & Heritage' },
  park: { bg: '#EAF4EF', accent: '#77A99A', primary: '#2F6B5F', label: 'Nature Walk' },
  pottery: { bg: '#F9ECE4', accent: '#C97B55', primary: '#2F6B5F', label: 'Pottery Studio' },
  knitting: { bg: '#F2EEF8', accent: '#9B82C4', primary: '#2F6B5F', label: 'Knitting Circle' },
  yoga: { bg: '#E6F4F1', accent: '#5CA497', primary: '#2F6B5F', label: 'Gentle Yoga' },
  painting: { bg: '#FDF1EC', accent: '#E08A6D', primary: '#2F6B5F', label: 'Watercolor Art' },
  cultural: { bg: '#EEF2FA', accent: '#6B85C4', primary: '#2F6B5F', label: 'Cultural Evening' },
  museum: { bg: '#F4F2EA', accent: '#A89660', primary: '#2F6B5F', label: 'Museum Tour' },
};

export function ActivityIllustration({ imageKey = 'park', title = '', className = 'w-full h-44' }) {
  const theme = ACTIVITY_THEMES[imageKey] || ACTIVITY_THEMES.park;

  return (
    <svg
      viewBox="0 0 400 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={title || theme.label}
    >
      <rect width="400" height="220" fill={theme.bg} />
      <circle cx="330" cy="48" r="54" fill={theme.accent} fillOpacity="0.22" />
      <circle cx="64" cy="186" r="70" fill={theme.primary} fillOpacity="0.08" />

      {imageKey === 'temple' && (
        <g transform="translate(120, 32)">
          <rect x="20" y="128" width="120" height="24" rx="4" fill="#2F6B5F" />
          <rect x="34" y="84" width="92" height="44" fill="#FFFFFF" stroke="#2F6B5F" strokeWidth="3" />
          <path d="M26 84L80 28L134 84H26Z" fill="#E8B86D" />
          <path d="M56 84L80 46L104 84H56Z" fill="#CF9A49" />
          <rect x="68" y="96" width="24" height="32" rx="12" fill="#2F6B5F" />
          <line x1="80" y1="12" x2="80" y2="28" stroke="#2F6B5F" strokeWidth="3" />
          <path d="M80 12L96 18L80 24Z" fill="#DC4545" />
        </g>
      )}

      {imageKey === 'park' && (
        <g>
          <path d="M0 165C95 140 205 148 400 170V220H0V165Z" fill="#77A99A" fillOpacity="0.45" />
          <rect x="92" y="98" width="12" height="65" rx="6" fill="#2F6B5F" />
          <circle cx="98" cy="78" r="36" fill="#77A99A" />
          <rect x="275" y="106" width="10" height="58" rx="5" fill="#2F6B5F" />
          <circle cx="280" cy="88" r="30" fill="#2F6B5F" fillOpacity="0.85" />
          <rect x="155" y="142" width="90" height="14" rx="4" fill="#E8B86D" />
          <rect x="165" y="156" width="8" height="18" fill="#53675F" />
          <rect x="227" y="156" width="8" height="18" fill="#53675F" />
        </g>
      )}

      {imageKey === 'pottery' && (
        <g transform="translate(135, 34)">
          <ellipse cx="65" cy="148" rx="56" ry="12" fill="#2F6B5F" fillOpacity="0.2" />
          <path d="M40 62C28 84 26 118 44 138H86C104 118 102 84 90 62H40Z" fill="#C97B55" />
          <ellipse cx="65" cy="62" rx="26" ry="8" fill="#A65D3B" />
          <path d="M34 94C48 100 82 100 96 94" stroke="#F3D299" strokeWidth="4" strokeLinecap="round" />
          <circle cx="115" cy="126" r="18" fill="#E8B86D" />
        </g>
      )}

      {imageKey === 'knitting' && (
        <g transform="translate(125, 42)">
          <circle cx="75" cy="76" r="44" fill="#9B82C4" />
          <path d="M42 56C65 72 88 70 110 52" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M36 80C66 96 92 92 114 76" stroke="#F3D299" strokeWidth="4" strokeLinecap="round" />
          <path d="M46 102C70 112 92 108 106 98" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <line x1="25" y1="22" x2="122" y2="120" stroke="#2F6B5F" strokeWidth="6" strokeLinecap="round" />
          <line x1="125" y1="22" x2="28" y2="120" stroke="#E8B86D" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}

      {imageKey === 'yoga' && (
        <g transform="translate(140, 35)">
          <rect x="0" y="142" width="120" height="12" rx="6" fill="#2F6B5F" />
          <circle cx="60" cy="36" r="16" fill="#E8B86D" />
          <path d="M60 56V102" stroke="#2F6B5F" strokeWidth="10" strokeLinecap="round" />
          <path d="M60 68C38 56 26 42 22 24" stroke="#77A99A" strokeWidth="8" strokeLinecap="round" />
          <path d="M60 68C82 56 94 42 98 24" stroke="#77A99A" strokeWidth="8" strokeLinecap="round" />
          <path d="M60 102L36 136H84L60 102Z" fill="#2F6B5F" />
        </g>
      )}

      {imageKey === 'painting' && (
        <g transform="translate(115, 36)">
          <rect x="28" y="14" width="114" height="134" rx="10" fill="#FFFFFF" stroke="#2F6B5F" strokeWidth="4" />
          <circle cx="66" cy="58" r="18" fill="#E8B86D" />
          <path d="M36 120L70 78L98 106L114 88L134 120H36Z" fill="#77A99A" />
          <circle cx="152" cy="116" r="26" fill="#F3D299" stroke="#2F6B5F" strokeWidth="3" />
          <circle cx="144" cy="108" r="5" fill="#DC4545" />
          <circle cx="158" cy="106" r="5" fill="#2F6B5F" />
          <circle cx="154" cy="122" r="5" fill="#6B85C4" />
        </g>
      )}

      {imageKey === 'cultural' && (
        <g transform="translate(115, 34)">
          <rect x="16" y="20" width="138" height="122" rx="14" fill="#2F6B5F" />
          <path d="M16 20C44 55 44 105 16 142" fill="#E8B86D" />
          <path d="M154 20C126 55 126 105 154 142" fill="#E8B86D" />
          <circle cx="85" cy="76" r="24" fill="#FFFFFF" fillOpacity="0.2" />
          <path d="M74 64V94M96 58V88M74 64L96 58" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <circle cx="70" cy="94" r="6" fill="#E8B86D" />
          <circle cx="92" cy="88" r="6" fill="#E8B86D" />
        </g>
      )}

      {imageKey === 'museum' && (
        <g transform="translate(115, 34)">
          <polygon points="85,16 18,54 152,54" fill="#2F6B5F" />
          <rect x="26" y="54" width="118" height="86" fill="#FFFFFF" stroke="#2F6B5F" strokeWidth="3" />
          <rect x="40" y="64" width="14" height="68" rx="3" fill="#E8B86D" />
          <rect x="78" y="64" width="14" height="68" rx="3" fill="#E8B86D" />
          <rect x="116" y="64" width="14" height="68" rx="3" fill="#E8B86D" />
          <rect x="16" y="136" width="138" height="14" rx="4" fill="#2F6B5F" />
        </g>
      )}
    </svg>
  );
}
