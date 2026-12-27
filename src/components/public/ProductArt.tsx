type Variant = 'cookware' | 'cooker' | 'storage' | 'dining' | 'appliance' | 'catering';

const VARIANT_META: Record<Variant, { label: string; aria: string }> = {
  cookware: { label: 'COOKWARE', aria: 'Illustration of a triply stainless steel kadai with lid' },
  cooker: { label: 'PRESSURE COOKERS', aria: 'Illustration of a stainless steel pressure cooker' },
  storage: { label: 'UTENSILS & STORAGE', aria: 'Illustration of a stacked tiffin carrier and steel container' },
  dining: { label: 'DINING & SERVING', aria: 'Illustration of a dinner plate, serving bowl and spoon' },
  appliance: { label: 'SMALL APPLIANCES', aria: 'Illustration of a mixer grinder with stainless steel jars' },
  catering: { label: 'HOTEL & CATERING', aria: 'Illustration of a commercial idli pot with steaming idlis' }
};

export function artVariantForCategory(categorySlug?: string | null): Variant {
  const slug = (categorySlug || '').toLowerCase();
  if (slug.includes('pressure') || slug.includes('cooker')) return 'cooker';
  if (slug.includes('hotel') || slug.includes('catering') || slug.includes('commercial')) return 'catering';
  if (slug.includes('utensil') || slug.includes('storage')) return 'storage';
  if (slug.includes('dining') || slug.includes('serving')) return 'dining';
  if (slug.includes('appliance') || slug.includes('small')) return 'appliance';
  if (slug.includes('cookware')) return 'cookware';
  return 'cookware';
}

/**
 * Inline SVG fallback artwork shown when a product has no uploaded photos yet.
 * One kitchenware illustration per category — no external images are loaded.
 */
export function ProductArt({ categorySlug, className }: { categorySlug?: string | null; className?: string }) {
  const v = artVariantForCategory(categorySlug);
  const u = `pa-${v}`;
  const meta = VARIANT_META[v];

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={meta.aria}
      className={className || 'h-full w-full'}
    >
      <defs>
        <linearGradient id={`${u}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#232E38" />
          <stop offset="0.55" stopColor="#141B21" />
          <stop offset="1" stopColor="#0B0F13" />
        </linearGradient>
        <linearGradient id={`${u}-steel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.32" stopColor="#D5DDE3" />
          <stop offset="0.58" stopColor="#F3F6F8" />
          <stop offset="1" stopColor="#8E9BA6" />
        </linearGradient>
        <linearGradient id={`${u}-steelDark`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A7B3BC" />
          <stop offset="0.5" stopColor="#6C7A85" />
          <stop offset="1" stopColor="#3A454E" />
        </linearGradient>
        <linearGradient id={`${u}-amber`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FCD34D" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id={`${u}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F59E0B" stopOpacity="0.32" />
          <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${u}-warm`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F5A623" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill={`url(#${u}-bg)`} />
      <g stroke="#FFFFFF" strokeOpacity="0.045" strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} x1={(i + 1) * 40} y1="0" x2={(i + 1) * 40} y2="300" />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={(i + 1) * 45} x2="400" y2={(i + 1) * 45} />
        ))}
      </g>
      <circle cx="330" cy="58" r="98" fill={`url(#${u}-glow)`} />

      {v === 'cookware' && <Cookware u={u} />}
      {v === 'cooker' && <Cooker u={u} />}
      {v === 'storage' && <Storage u={u} />}
      {v === 'dining' && <Dining u={u} />}
      {v === 'appliance' && <Appliance u={u} />}
      {v === 'catering' && <Catering u={u} />}

      <g fontFamily="Inter, Arial, sans-serif" fontSize="10" fontWeight="700" letterSpacing="2.2" fill="#FBBF24" opacity="0.9">
        <text x="22" y="282">{meta.label}</text>
      </g>
      <circle cx="42" cy="44" r="22" fill="none" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 5" />
      <rect x="0.5" y="0.5" width="399" height="299" fill="none" stroke="#FFFFFF" strokeOpacity="0.06" />
    </svg>
  );
}

function Note({ children, y = 34 }: { children: string; y?: number }) {
  return (
    <text x="378" y={y} textAnchor="end" fontFamily="Inter, Arial, sans-serif" fontSize="10" fontWeight="700" fill="#FDE68A">
      {children}
    </text>
  );
}

/* ------------------------------- Cookware: triply kadai with glass lid ------------------------------- */
function Cookware({ u }: { u: string }) {
  return (
    <g>
      <ellipse cx="200" cy="240" rx="128" ry="14" fill="#000000" opacity="0.35" />
      {/* loop handles */}
      <path d="M 86 118 q -30 -4 -30 18 q 0 20 30 14" fill="none" stroke={`url(#${u}-steelDark)`} strokeWidth="9" strokeLinecap="round" />
      <path d="M 314 118 q 30 -4 30 18 q 0 20 -30 14" fill="none" stroke={`url(#${u}-steelDark)`} strokeWidth="9" strokeLinecap="round" />
      {/* kadai body */}
      <path d="M 82 128 Q 92 226 200 230 Q 308 226 318 128 Z" fill={`url(#${u}-steel)`} />
      <path d="M 104 146 Q 110 202 142 218" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
      <path d="M 296 148 Q 290 204 258 218" fill="none" stroke="#5C6974" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />
      {/* rim */}
      <ellipse cx="200" cy="128" rx="118" ry="24" fill={`url(#${u}-steelDark)`} />
      <ellipse cx="200" cy="127" rx="103" ry="17" fill="#1F2933" />
      <ellipse cx="200" cy="127" rx="103" ry="17" fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.2" />
      {/* glass lid */}
      <path d="M 112 124 Q 200 46 288 124 Z" fill="#FFFFFF" opacity="0.14" />
      <path d="M 112 124 Q 200 46 288 124" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2.2" />
      <path d="M 142 110 Q 160 82 194 70" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
      <rect x="190" y="56" width="20" height="14" rx="4" fill={`url(#${u}-steelDark)`} />
      <circle cx="200" cy="52" r="10" fill={`url(#${u}-amber)`} />
      <circle cx="197" cy="49" r="3" fill="#FFFFFF" opacity="0.6" />
      {/* steam */}
      <path d="M 262 112 q 10 -12 0 -24 q -10 -12 0 -24" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 282 116 q 8 -10 0 -20" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round" />
      <Note>TRIPLY · 24 cm</Note>
      <circle cx="342" cy="246" r="6" fill={`url(#${u}-amber)`} />
    </g>
  );
}

/* ------------------------------- Pressure cooker ------------------------------- */
function Cooker({ u }: { u: string }) {
  return (
    <g>
      <ellipse cx="204" cy="256" rx="104" ry="12" fill="#000000" opacity="0.38" />
      {/* side handle */}
      <rect x="286" y="134" width="72" height="15" rx="7.5" fill={`url(#${u}-steelDark)`} />
      <rect x="292" y="138" width="40" height="4" rx="2" fill="#FFFFFF" opacity="0.3" />
      <rect x="70" y="144" width="48" height="14" rx="7" fill={`url(#${u}-steelDark)`} />
      {/* body */}
      <path d="M 112 122 L 288 122 L 288 198 Q 288 250 200 250 Q 112 250 112 198 Z" fill={`url(#${u}-steel)`} />
      <path d="M 132 144 L 132 196" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="7" strokeLinecap="round" />
      <path d="M 268 146 L 268 196" fill="none" stroke="#5C6974" strokeOpacity="0.4" strokeWidth="5" strokeLinecap="round" />
      {/* rim band */}
      <rect x="102" y="110" width="196" height="16" rx="8" fill={`url(#${u}-steelDark)`} />
      {/* lid */}
      <path d="M 108 112 Q 110 74 200 72 Q 290 74 292 112 Z" fill={`url(#${u}-steel)`} />
      <path d="M 132 104 Q 138 84 174 78" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="4.5" strokeLinecap="round" />
      {/* whistle */}
      <rect x="190" y="58" width="20" height="18" rx="5" fill={`url(#${u}-amber)`} />
      <rect x="186" y="54" width="28" height="7" rx="3.5" fill="#FCD34D" />
      {/* lid handle arch */}
      <path d="M 228 82 Q 250 48 272 82" fill="none" stroke={`url(#${u}-steelDark)`} strokeWidth="9" strokeLinecap="round" />
      {/* safety valve */}
      <circle cx="150" cy="92" r="5" fill="#F59E0B" />
      <circle cx="150" cy="92" r="2" fill="#7C2D12" opacity="0.6" />
      {/* steam */}
      <path d="M 318 112 q 9 -11 0 -22 q -9 -11 0 -22" fill="none" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="2.6" strokeLinecap="round" />
      <Note>5 L · SS 304</Note>
      <circle cx="60" cy="238" r="6" fill={`url(#${u}-amber)`} />
    </g>
  );
}

/* ------------------------------- Utensils & storage: tiffin carrier + dabba ------------------------------- */
function Storage({ u }: { u: string }) {
  return (
    <g>
      <ellipse cx="200" cy="244" rx="140" ry="13" fill="#000000" opacity="0.34" />
      {/* tiffin carrier: handle */}
      <path d="M 172 66 Q 200 38 228 66" fill="none" stroke={`url(#${u}-steelDark)`} strokeWidth="8" strokeLinecap="round" />
      {/* top lid */}
      <path d="M 140 92 Q 142 66 200 64 Q 258 66 260 92 Z" fill={`url(#${u}-steel)`} />
      {/* tiers */}
      <rect x="136" y="92" width="128" height="44" rx="9" fill={`url(#${u}-steel)`} />
      <rect x="136" y="140" width="128" height="44" rx="9" fill={`url(#${u}-steelDark)`} />
      <rect x="136" y="188" width="128" height="46" rx="9" fill={`url(#${u}-steel)`} />
      <rect x="150" y="100" width="58" height="5" rx="2.5" fill="#FFFFFF" opacity="0.65" />
      <rect x="150" y="150" width="44" height="5" rx="2.5" fill="#FFFFFF" opacity="0.4" />
      <rect x="150" y="198" width="58" height="5" rx="2.5" fill="#FFFFFF" opacity="0.65" />
      {/* side clips */}
      <rect x="126" y="100" width="14" height="20" rx="4" fill={`url(#${u}-amber)`} />
      <rect x="126" y="196" width="14" height="20" rx="4" fill={`url(#${u}-amber)`} />
      <rect x="260" y="100" width="14" height="20" rx="4" fill={`url(#${u}-amber)`} />
      <rect x="260" y="196" width="14" height="20" rx="4" fill={`url(#${u}-amber)`} />
      <rect x="122" y="232" width="156" height="10" rx="5" fill="#2E3942" />
      {/* left dabba / container */}
      <rect x="58" y="146" width="58" height="88" rx="10" fill={`url(#${u}-steelDark)`} />
      <rect x="52" y="132" width="70" height="18" rx="7" fill={`url(#${u}-steel)`} />
      <ellipse cx="87" cy="130" rx="16" ry="6" fill={`url(#${u}-steelDark)`} />
      <rect x="68" y="160" width="7" height="58" rx="3.5" fill="#FFFFFF" opacity="0.4" />
      {/* right tumbler stack */}
      <path d="M 300 154 L 346 154 L 340 234 L 306 234 Z" fill={`url(#${u}-steel)`} />
      <rect x="296" y="142" width="54" height="14" rx="7" fill={`url(#${u}-steelDark)`} />
      <path d="M 310 166 L 313 224" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
      <Note>AIRTIGHT · 12 pcs</Note>
      <circle cx="40" cy="112" r="6" fill={`url(#${u}-amber)`} />
    </g>
  );
}

/* ------------------------------- Dining & serving: plate, bowl, spoon ------------------------------- */
function Dining({ u }: { u: string }) {
  return (
    <g>
      <ellipse cx="200" cy="256" rx="132" ry="12" fill="#000000" opacity="0.34" />
      {/* spoon behind */}
      <g transform="rotate(26 300 92)">
        <ellipse cx="300" cy="74" rx="17" ry="25" fill={`url(#${u}-steel)`} />
        <ellipse cx="300" cy="74" rx="10" ry="16" fill="#FFFFFF" opacity="0.25" />
        <rect x="295" y="96" width="10" height="86" rx="5" fill={`url(#${u}-steelDark)`} />
        <rect x="297" y="102" width="3" height="60" rx="1.5" fill="#FFFFFF" opacity="0.4" />
      </g>
      {/* dinner plate */}
      <circle cx="168" cy="168" r="94" fill={`url(#${u}-steelDark)`} />
      <circle cx="168" cy="168" r="88" fill={`url(#${u}-steel)`} />
      <circle cx="168" cy="168" r="66" fill="#E7ECF0" opacity="0.9" />
      <circle cx="168" cy="168" r="66" fill="none" stroke="#7A8792" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="168" cy="168" r="78" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.6" />
      <path d="M 112 122 A 80 80 0 0 1 176 90" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="4" strokeLinecap="round" />
      {/* serving bowl */}
      <ellipse cx="262" cy="190" rx="62" ry="19" fill={`url(#${u}-steel)`} />
      <ellipse cx="262" cy="190" rx="52" ry="13" fill="#1F2933" />
      <ellipse cx="262" cy="191" rx="52" ry="13" fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.2" />
      <path d="M 201 190 Q 208 254 262 254 Q 316 254 323 190 Z" fill={`url(#${u}-steelDark)`} />
      <path d="M 214 202 Q 222 236 250 246" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
      <Note>DINNER · 18 pcs</Note>
      <circle cx="350" cy="228" r="6" fill={`url(#${u}-amber)`} />
    </g>
  );
}

/* ------------------------------- Small appliances: mixer grinder + chutney jar ------------------------------- */
function Appliance({ u }: { u: string }) {
  return (
    <g>
      <ellipse cx="200" cy="252" rx="128" ry="12" fill="#000000" opacity="0.36" />
      {/* main jar */}
      <path d="M 118 188 L 132 108 L 202 108 L 214 188 Z" fill="#FFFFFF" opacity="0.2" />
      <path d="M 118 188 L 132 108 L 202 108 L 214 188 Z" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="2.2" />
      <path d="M 134 120 L 124 180" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
      {/* jar lid */}
      <rect x="126" y="90" width="82" height="20" rx="7" fill={`url(#${u}-steelDark)`} />
      <rect x="148" y="80" width="38" height="14" rx="5" fill={`url(#${u}-steel)`} />
      {/* jar handle */}
      <path d="M 212 122 q 34 4 30 32 q -4 26 -30 24" fill="none" stroke={`url(#${u}-steelDark)`} strokeWidth="8" strokeLinecap="round" />
      {/* blades */}
      <path d="M 140 178 L 190 166 M 190 178 L 140 166" stroke="#D8E0E6" strokeWidth="3.5" strokeLinecap="round" />
      {/* motor base */}
      <rect x="104" y="186" width="124" height="62" rx="18" fill={`url(#${u}-steel)`} />
      <rect x="116" y="196" width="100" height="8" rx="4" fill="#FFFFFF" opacity="0.5" />
      <circle cx="138" cy="224" r="13" fill="#1F2933" />
      <circle cx="138" cy="224" r="8" fill={`url(#${u}-amber)`} />
      <rect x="164" y="214" width="20" height="7" rx="3.5" fill="#1F2933" opacity="0.75" />
      <rect x="164" y="226" width="20" height="7" rx="3.5" fill="#1F2933" opacity="0.45" />
      <rect x="192" y="216" width="24" height="20" rx="5" fill="#1F2933" opacity="0.7" />
      <rect x="110" y="244" width="112" height="9" rx="4.5" fill="#1B232B" />
      {/* chutney jar */}
      <path d="M 276 176 L 284 150 L 332 150 L 340 176 Z" fill="#FFFFFF" opacity="0.2" />
      <rect x="272" y="170" width="72" height="72" rx="12" fill="#FFFFFF" opacity="0.16" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" />
      <rect x="280" y="140" width="56" height="16" rx="6" fill={`url(#${u}-steelDark)`} />
      <rect x="280" y="240" width="56" height="10" rx="5" fill="#1B232B" />
      <path d="M 288 184 L 288 228" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="4.5" strokeLinecap="round" />
      {/* power ticks */}
      <path d="M 68 120 l -12 -10 M 86 104 l -8 -14 M 64 146 l -16 -2" stroke="#FBBF24" strokeOpacity="0.8" strokeWidth="3" strokeLinecap="round" />
      <Note>750 W · 5 JARS</Note>
      <circle cx="56" cy="236" r="6" fill={`url(#${u}-amber)`} />
    </g>
  );
}

/* ------------------------------- Hotel & catering: commercial idli pot ------------------------------- */
function Catering({ u }: { u: string }) {
  return (
    <g>
      <ellipse cx="200" cy="254" rx="128" ry="12" fill="#000000" opacity="0.36" />
      {/* steam */}
      <path d="M 150 74 q 10 -12 0 -24 q -10 -12 0 -24" fill="none" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 250 74 q 10 -12 0 -24 q -10 -12 0 -24" fill="none" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 200 62 q 9 -10 0 -20" fill="none" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2.4" strokeLinecap="round" />
      {/* side handles */}
      <rect x="66" y="150" width="52" height="15" rx="7.5" fill={`url(#${u}-steelDark)`} />
      <rect x="282" y="150" width="52" height="15" rx="7.5" fill={`url(#${u}-steelDark)`} />
      {/* pot body */}
      <path d="M 112 128 L 288 128 L 288 204 Q 288 248 200 248 Q 112 248 112 204 Z" fill={`url(#${u}-steel)`} />
      <path d="M 132 148 L 132 200" fill="none" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="7" strokeLinecap="round" />
      <path d="M 268 150 L 268 200" fill="none" stroke="#5C6974" strokeOpacity="0.4" strokeWidth="5" strokeLinecap="round" />
      {/* rim */}
      <ellipse cx="200" cy="128" rx="90" ry="17" fill={`url(#${u}-steelDark)`} />
      <ellipse cx="200" cy="127" rx="78" ry="12" fill="#1F2933" />
      {/* idli plate with idlis */}
      <ellipse cx="200" cy="112" rx="72" ry="14" fill={`url(#${u}-steel)`} />
      <ellipse cx="200" cy="109" rx="58" ry="9" fill="#D9E1E7" />
      {[150, 180, 212, 244].map((cx, i) => (
        <g key={cx}>
          <ellipse cx={cx} cy={94 - (i === 1 || i === 2 ? 3 : 0)} rx="16" ry="12" fill="#F7F9FA" />
          <ellipse cx={cx} cy={94 - (i === 1 || i === 2 ? 3 : 0)} rx="16" ry="12" fill="none" stroke="#B9C4CC" strokeWidth="1" />
          <ellipse cx={cx - 4} cy={90 - (i === 1 || i === 2 ? 3 : 0)} rx="5" ry="3" fill="#FFFFFF" />
        </g>
      ))}
      {/* amber accent */}
      <circle cx="342" cy="232" r="6" fill={`url(#${u}-amber)`} />
      <Note>COMMERCIAL · 24 IDLIS</Note>
    </g>
  );
}
