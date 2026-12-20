"use client";

/**
 * Custom playful Indian royal vector illustrations for Raja, Rani, Sipahi, Chor,
 * plus the ornamental folded Chit Card Back.
 */

export function RajaIllustration({ className = "w-28 h-28" }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Raja - The Royal King">
      <defs>
        <radialGradient id="rajaGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="65%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#6d28d9" />
        </radialGradient>
        <linearGradient id="rajaRobe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
        <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      {/* Royal halo */}
      <circle cx="80" cy="80" r="72" fill="url(#rajaGlow)" />
      <circle cx="80" cy="80" r="64" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="6 5" opacity="0.7" />
      {/* Shoulders & sherwani */}
      <path d="M28 148 C30 112 52 104 80 104 C108 104 130 112 132 148 Z" fill="url(#rajaRobe)" />
      {/* Royal sash */}
      <path d="M46 112 L106 148 L88 148 L36 122 Z" fill="#f97316" />
      <path d="M44 114 L102 148" stroke="#fde68a" strokeWidth="2" />
      {/* Gold collar & necklace */}
      <path d="M62 106 Q80 124 98 106" fill="none" stroke="url(#goldGrad)" strokeWidth="6" strokeLinecap="round" />
      <circle cx="80" cy="119" r="5" fill="#e11d48" stroke="#fde68a" strokeWidth="2" />
      {/* Neck & Face */}
      <rect x="70" y="92" width="20" height="18" rx="8" fill="#d99a6c" />
      <ellipse cx="80" cy="76" rx="26" ry="28" fill="#eab687" />
      {/* Ears & earrings */}
      <circle cx="53" cy="78" r="6" fill="#d99a6c" />
      <circle cx="107" cy="78" r="6" fill="#d99a6c" />
      <circle cx="53" cy="84" r="2.6" fill="#fbbf24" />
      <circle cx="107" cy="84" r="2.6" fill="#fbbf24" />
      {/* Friendly confident eyes */}
      <circle cx="70" cy="74" r="3.4" fill="#2e1065" />
      <circle cx="90" cy="74" r="3.4" fill="#2e1065" />
      <circle cx="71.2" cy="72.8" r="1.1" fill="#fff" />
      <circle cx="91.2" cy="72.8" r="1.1" fill="#fff" />
      {/* Eyebrows */}
      <path d="M63 67 Q70 63 76 67" stroke="#2e1065" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <path d="M84 67 Q90 63 97 67" stroke="#2e1065" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      {/* Tilak */}
      <path d="M80 61 L83 68 L80 71 L77 68 Z" fill="#e11d48" />
      {/* Playful handlebar mustache */}
      <path
        d="M80 86 C74 82 62 84 58 90 C63 93 74 91 80 88 C86 91 97 93 102 90 C98 84 86 82 80 86 Z"
        fill="#2e1065"
      />
      {/* Warm smile */}
      <path d="M72 93 Q80 99 88 93" stroke="#9a3412" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Grand golden crown */}
      <path
        d="M49 58 L46 30 L64 42 L80 20 L96 42 L114 30 L111 58 Z"
        fill="url(#goldGrad)"
        stroke="#92400e"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="49" y="52" width="62" height="9" rx="4" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
      {/* Crown jewels */}
      <circle cx="80" cy="36" r="4.5" fill="#e11d48" stroke="#fef08a" strokeWidth="1.5" />
      <circle cx="63" cy="46" r="3" fill="#0d9488" stroke="#fef08a" strokeWidth="1" />
      <circle cx="97" cy="46" r="3" fill="#0d9488" stroke="#fef08a" strokeWidth="1" />
      <circle cx="80" cy="56.5" r="2.6" fill="#fef08a" />
      {/* Feather plume */}
      <path d="M80 20 C76 8 92 4 98 16 C92 14 86 16 80 20 Z" fill="#fef08a" stroke="#e11d48" strokeWidth="1.5" />
      {/* Sparkles */}
      <path d="M26 42 L29 48 L35 51 L29 54 L26 60 L23 54 L17 51 L23 48 Z" fill="#fef08a" />
      <path d="M134 52 L136 56 L140 58 L136 60 L134 64 L132 60 L128 58 L132 56 Z" fill="#fef08a" />
    </svg>
  );
}

export function RaniIllustration({ className = "w-28 h-28" }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Rani - The Graceful Queen">
      <defs>
        <radialGradient id="raniGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fbcfe8" />
          <stop offset="55%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#6b21a8" />
        </radialGradient>
        <linearGradient id="raniSaree" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#be185d" />
        </linearGradient>
        <linearGradient id="raniGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="72" fill="url(#raniGlow)" />
      <circle cx="80" cy="80" r="64" fill="none" stroke="#fce7f3" strokeWidth="2.5" strokeDasharray="4 6" opacity="0.75" />
      {/* Graceful flowing dupatta */}
      <path d="M36 66 C26 98 22 128 32 148 L128 148 C138 128 134 98 124 66 Z" fill="#9d174d" opacity="0.88" />
      {/* Hair silhouette */}
      <path d="M46 72 C44 42 62 34 80 34 C98 34 116 42 114 72 C114 88 106 96 102 96 L58 96 C54 96 46 88 46 72 Z" fill="#1e1b4b" />
      {/* Royal lehenga shoulders */}
      <path d="M32 148 C35 114 54 106 80 106 C106 106 125 114 128 148 Z" fill="url(#raniSaree)" />
      <path d="M38 144 Q80 116 122 144" stroke="#fde68a" strokeWidth="3.5" fill="none" />
      {/* Gold haar necklace */}
      <path d="M60 108 Q80 128 100 108" fill="none" stroke="url(#raniGold)" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="80" cy="121" r="4.8" fill="#0d9488" stroke="#fef08a" strokeWidth="2" />
      {/* Neck & Face */}
      <rect x="71" y="92" width="18" height="17" rx="8" fill="#e5ad82" />
      <ellipse cx="80" cy="76" rx="24" ry="26" fill="#f3c49d" />
      {/* Hair parting bangs */}
      <path d="M55 68 Q68 50 80 56 Q92 50 105 68 Q94 45 80 45 Q66 45 55 68 Z" fill="#1e1b4b" />
      {/* Jhumka earrings */}
      <circle cx="54" cy="84" r="3" fill="#fbbf24" />
      <path d="M50 93 L58 93 L54 85 Z" fill="url(#raniGold)" />
      <circle cx="106" cy="84" r="3" fill="#fbbf24" />
      <path d="M102 93 L110 93 L106 85 Z" fill="url(#raniGold)" />
      {/* Expressive eyes */}
      <ellipse cx="70" cy="75" rx="3.5" ry="4" fill="#1e1b4b" />
      <ellipse cx="90" cy="75" rx="3.5" ry="4" fill="#1e1b4b" />
      <circle cx="71.2" cy="73.5" r="1.3" fill="#fff" />
      <circle cx="91.2" cy="73.5" r="1.3" fill="#fff" />
      {/* Soft blush */}
      <circle cx="62" cy="83" r="4.5" fill="#fb7185" opacity="0.45" />
      <circle cx="98" cy="83" r="4.5" fill="#fb7185" opacity="0.45" />
      {/* Bindi */}
      <circle cx="80" cy="65" r="3" fill="#e11d48" />
      {/* Sweet smile */}
      <path d="M72 88 Q80 95 88 88" stroke="#be123c" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* Elegant Maang Tikka & Tiara */}
      <path d="M52 54 L62 34 L80 44 L98 34 L108 54 Q80 44 52 54 Z" fill="url(#raniGold)" stroke="#92400e" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="80" y1="44" x2="80" y2="57" stroke="#fef08a" strokeWidth="2.2" />
      <circle cx="80" cy="57" r="4" fill="#ec4899" stroke="#fef08a" strokeWidth="1.6" />
      <circle cx="62" cy="40" r="2.6" fill="#fef08a" />
      <circle cx="98" cy="40" r="2.6" fill="#fef08a" />
      {/* Lotus sparkle */}
      <path d="M27 52 L29 57 L34 59 L29 61 L27 66 L25 61 L20 59 L25 57 Z" fill="#fef08a" />
      <path d="M132 42 L135 48 L141 51 L135 54 L132 60 L129 54 L123 51 L129 48 Z" fill="#fce7f3" />
    </svg>
  );
}

export function SipahiIllustration({ className = "w-28 h-28" }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Sipahi - The Brave Royal Guard">
      <defs>
        <radialGradient id="sipahiGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
        <linearGradient id="armorGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="shieldGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="72" fill="url(#sipahiGlow)" />
      <circle cx="80" cy="80" r="64" fill="none" stroke="#bae6fd" strokeWidth="2.5" strokeDasharray="8 5" opacity="0.65" />
      {/* Brave guard shoulders */}
      <path d="M26 148 C30 112 52 104 80 104 C108 104 130 112 134 148 Z" fill="url(#armorGrad)" />
      {/* Cross straps & badge */}
      <path d="M46 108 L108 148 M114 108 L52 148" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
      <circle cx="80" cy="126" r="10" fill="url(#shieldGold)" stroke="#1e3a8a" strokeWidth="2.5" />
      <path d="M80 119 L82.5 124 L88 124.8 L84 128.5 L85 134 L80 131.2 L75 134 L76 128.5 L72 124.8 L77.5 124 Z" fill="#1e3a8a" />
      {/* Neck & Face */}
      <rect x="70" y="92" width="20" height="17" rx="8" fill="#d99a6c" />
      <ellipse cx="80" cy="77" rx="25" ry="26" fill="#e6b082" />
      {/* Determined eyes */}
      <circle cx="70" cy="75" r="3.4" fill="#0f172a" />
      <circle cx="90" cy="75" r="3.4" fill="#0f172a" />
      <circle cx="71.2" cy="73.6" r="1.2" fill="#fff" />
      <circle cx="91.2" cy="73.6" r="1.2" fill="#fff" />
      {/* Focused brows */}
      <path d="M62 67 L76 70" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M98 67 L84 70" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
      {/* Proud mustache */}
      <path d="M80 86 C73 83 65 86 64 90 C70 91 76 90 80 88 C84 90 90 91 96 90 C95 86 87 83 80 86 Z" fill="#1e293b" />
      {/* Guard Helmet / Turban */}
      <path
        d="M48 64 C46 36 62 24 80 24 C98 24 114 36 112 64 Z"
        fill="#0f4c81"
        stroke="url(#shieldGold)"
        strokeWidth="3.5"
      />
      <rect x="46" y="57" width="68" height="10" rx="5" fill="url(#shieldGold)" stroke="#92400e" strokeWidth="1.5" />
      {/* Helmet crest & spike */}
      <circle cx="80" cy="42" r="7" fill="url(#shieldGold)" stroke="#0f172a" strokeWidth="1.5" />
      <circle cx="80" cy="42" r="3.2" fill="#38bdf8" />
      <path d="M80 24 L84 12 L80 15 L76 12 Z" fill="#fef08a" />
      {/* Decorative mini shield icon on side */}
      <path
        d="M126 76 L142 82 L140 99 C139 107 132 113 126 116 C120 113 113 107 112 99 L110 82 Z"
        fill="url(#shieldGold)"
        stroke="#1e3a8a"
        strokeWidth="2.5"
      />
      <path d="M126 83 L126 109" stroke="#1e3a8a" strokeWidth="2.5" />
      <path d="M117 94 L135 94" stroke="#1e3a8a" strokeWidth="2.5" />
    </svg>
  );
}

export function ChorIllustration({ className = "w-28 h-28" }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="Chor - The Mischievous Thief">
      <defs>
        <radialGradient id="chorGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="48%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#134e4a" />
        </radialGradient>
        <linearGradient id="chorHood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="72" fill="url(#chorGlow)" />
      <circle cx="80" cy="80" r="64" fill="none" stroke="#fdba74" strokeWidth="2.5" strokeDasharray="5 7" opacity="0.7" />
      {/* Cloak / Outfit */}
      <path d="M28 148 C32 112 52 104 80 104 C108 104 128 112 132 148 Z" fill="#115e59" />
      {/* Striped mischievous tunic accent */}
      <path d="M50 116 L110 116 L116 128 L44 128 Z" fill="#042f2e" opacity="0.5" />
      <path d="M40 138 L120 138 L126 148 L34 148 Z" fill="#042f2e" opacity="0.5" />
      {/* Orange scarf */}
      <path d="M52 102 Q80 120 108 102 L114 114 Q80 130 46 114 Z" fill="url(#chorHood)" />
      <path d="M100 112 L112 136 L98 134 L90 116 Z" fill="#ea580c" />
      {/* Head & sneaky cap */}
      <ellipse cx="80" cy="76" rx="25" ry="26" fill="#e5ad82" />
      <path d="M52 64 C52 38 66 30 82 30 C100 30 112 40 110 64 Z" fill="#0f172a" />
      <path d="M52 57 Q80 48 110 57 L110 64 Q80 56 52 64 Z" fill="#f97316" />
      {/* Classic domino thief mask */}
      <path
        d="M52 68 Q66 63 80 71 Q94 63 108 68 L106 83 Q92 87 80 79 Q68 87 54 83 Z"
        fill="#0f172a"
        stroke="#f97316"
        strokeWidth="1.5"
      />
      {/* Mischievous side-eye glance */}
      <ellipse cx="69" cy="75" rx="4.5" ry="4" fill="#fff" />
      <ellipse cx="91" cy="75" rx="4.5" ry="4" fill="#fff" />
      <circle cx="71" cy="75" r="2.3" fill="#0f172a" />
      <circle cx="93" cy="75" r="2.3" fill="#0f172a" />
      {/* Playful smirk */}
      <path d="M69 91 Q82 97 94 87" stroke="#451a03" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* Little gold loot coin floating beside */}
      <circle cx="126" cy="52" r="11" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
      <text x="126" y="56.5" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="bold">₹</text>
      <circle cx="33" cy="64" r="6" fill="#fbbf24" opacity="0.85" />
    </svg>
  );
}

export function CharacterIllustration({ character, className = "w-28 h-28" }) {
  switch (character) {
    case "RAJA":
      return <RajaIllustration className={className} />;
    case "RANI":
      return <RaniIllustration className={className} />;
    case "SIPAHI":
      return <SipahiIllustration className={className} />;
    case "CHOR":
      return <ChorIllustration className={className} />;
    default:
      return null;
  }
}

export function ChitCardBack({ className = "w-full h-full" }) {
  return (
    <div
      className={`relative rounded-3xl overflow-hidden bg-gradient-to-br from-royal-800 via-royal-900 to-royal-950 border-[3px] border-amber-400/90 shadow-card flex flex-col items-center justify-center p-5 select-none ${className}`}
    >
      {/* Inner ornate gold border */}
      <div className="absolute inset-2.5 rounded-2xl border border-amber-300/60 pointer-events-none" />
      <div className="absolute inset-4 rounded-xl border border-dashed border-amber-400/40 pointer-events-none" />

      {/* Corner ornaments */}
      <span className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-amber-300 rounded-tl-md" />
      <span className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-amber-300 rounded-tr-md" />
      <span className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-amber-300 rounded-bl-md" />
      <span className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-amber-300 rounded-br-md" />

      {/* Mandala SVG center */}
      <svg viewBox="0 0 120 120" className="w-28 h-28 sm:w-32 sm:h-32 text-amber-300 animate-spin-slow opacity-90">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="60" cy="60" r="46" strokeDasharray="4 4" />
          <circle cx="60" cy="60" r="34" />
          <path d="M60 12 L72 48 L108 60 L72 72 L60 108 L48 72 L12 60 L48 48 Z" fill="rgba(251,191,36,0.12)" />
          <path d="M60 22 L68 52 L98 60 L68 68 L60 98 L52 68 L22 60 L52 52 Z" />
        </g>
        <circle cx="60" cy="60" r="14" fill="rgba(249,115,22,0.85)" stroke="#fef08a" strokeWidth="2" />
        <text x="60" y="66" textAnchor="middle" fill="#fff8ec" fontSize="18" fontWeight="800">
          ?
        </text>
      </svg>

      <div className="mt-4 text-center relative z-10">
        <p className="font-display text-lg sm:text-xl font-extrabold tracking-wide text-gold-gradient uppercase">
          Secret Chit
        </p>
        <p className="text-xs text-amber-200/80 font-medium mt-0.5">
          Tap below to peek privately
        </p>
      </div>
    </div>
  );
}
