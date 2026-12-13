// All art is inline SVG drawn by code: card icons, creature silhouettes, the hero.
const ICON_PATHS = {
  blade: 'M32 4 L40 26 L36 44 L28 44 L24 26 Z M20 48 h24 v6 H20 Z M29 54 h6 v8 h-6 Z',
  shield: 'M32 4 L54 12 V30 C54 46 44 56 32 62 C20 56 10 46 10 30 V12 Z',
  wave: 'M4 24 C14 12 24 36 34 24 C44 12 54 36 62 26 L62 38 C52 50 42 26 32 38 C22 50 12 26 4 36 Z M4 46 C14 36 24 58 34 46 C44 36 54 58 62 48 L62 58 C52 68 42 48 32 58 C22 68 12 48 4 56 Z',
  eye: 'M4 32 C16 14 48 14 60 32 C48 50 16 50 4 32 Z M32 22 a10 10 0 1 0 0.1 0 Z',
  flame: 'M32 4 C40 18 52 24 52 40 a20 20 0 1 1 -40 0 C12 26 24 18 32 4 Z M32 34 C37 42 42 45 42 51 a10 10 0 1 1 -20 0 C22 44 27 41 32 34 Z',
  thorn: 'M30 62 C30 40 34 22 48 6 L52 10 C40 24 36 42 38 62 Z M34 34 L16 24 L20 38 Z M36 48 L54 40 L48 54 Z',
  map: 'M8 12 L24 6 L40 12 L56 6 V52 L40 58 L24 52 L8 58 Z M24 6 V52 M40 12 V58',
  hammer: 'M10 12 h34 a6 6 0 0 1 6 6 v8 a6 6 0 0 1 -6 6 H10 a6 6 0 0 1 -6 -6 v-8 a6 6 0 0 1 6 -6 Z M27 32 h10 v30 H27 Z',
  fangs: 'M12 10 C16 30 20 44 28 56 C30 40 30 24 26 10 Z M52 10 C48 30 44 44 36 56 C34 40 34 24 38 10 Z',
  wind: 'M6 22 h34 a8 8 0 1 0 -8 -8 M6 36 h44 a8 8 0 1 1 -8 8 M6 50 h26',
  fist: 'M18 30 V16 a6 6 0 0 1 12 0 V14 a6 6 0 0 1 12 0 v16 c8 2 10 8 8 16 c-2 10 -10 16 -20 16 S12 54 12 42 V34 a6 6 0 0 1 6 -4 Z',
  dart: 'M8 56 L44 20 L58 6 L52 26 L24 52 Z M44 20 L52 26 M14 42 l8 8',
  drop: 'M32 4 C40 20 52 30 52 44 a20 20 0 1 1 -40 0 C12 30 24 20 32 4 Z',
  coin: 'M32 8 a24 24 0 1 0 0.1 0 Z M32 18 v28 M24 26 c0-4 16-4 16 2 c0 8-16 4-16 12 c0 6 16 6 16 0',
  mirror: 'M20 6 h24 a6 6 0 0 1 6 6 v28 a6 6 0 0 1 -6 6 H20 a6 6 0 0 1 -6 -6 V12 a6 6 0 0 1 6 -6 Z M24 38 L40 16 M32 42 L46 24 M27 52 h10 v10 H27 Z',
  storm: 'M36 4 L14 38 h14 L24 62 L52 26 H36 Z',
  bell: 'M32 8 a6 6 0 0 1 6 6 c8 4 12 12 12 24 l4 10 H10 l4-10 c0-12 4-20 12-24 a6 6 0 0 1 6-6 Z M26 54 a6 6 0 0 0 12 0',
  axe: 'M40 6 C54 10 60 24 56 40 L40 32 Z M36 10 L20 58 L12 54 L30 6 Z',
  banner: 'M14 4 h6 v58 h-6 Z M20 8 h34 l-8 10 8 10 H20 Z',
  leaf: 'M54 10 C30 12 14 28 12 54 C38 52 54 36 54 10 Z M16 50 C26 36 38 26 50 16',
  vine: 'M14 60 C14 36 50 40 50 20 a10 10 0 1 0 -10 10 M20 44 l-10 -6 M44 30 l10 -8',
  seed: 'M32 58 C18 48 14 30 24 16 C28 10 36 10 40 16 C50 30 46 48 32 58 Z M32 14 V4',
  moon: 'M44 6 A26 26 0 1 0 58 44 A20 20 0 0 1 44 6 Z',
  heart: 'M32 58 C10 40 6 26 14 15 C21 6 32 10 32 20 C32 10 43 6 50 15 C58 26 54 40 32 58 Z',
  dice: 'M12 12 h40 v40 H12 Z M22 22 a4 4 0 1 0 0.1 0 M42 22 a4 4 0 1 0 0.1 0 M32 32 a4 4 0 1 0 0.1 0 M22 42 a4 4 0 1 0 0.1 0 M42 42 a4 4 0 1 0 0.1 0',
  bolt: 'M38 4 L16 36 h13 L24 62 L50 28 H36 Z',
  anchor: 'M32 6 a7 7 0 1 0 0.1 0 M32 20 v34 M14 34 c0 14 8 22 18 24 c10-2 18-10 18-24 M8 28 l6 8 8-4 M56 28 l-6 8 -8-4 M20 28 h24',
  feather: 'M52 8 C34 10 16 28 12 52 L8 60 L16 56 C40 52 54 32 52 8 Z M16 52 C26 36 38 24 50 14',
  lantern: 'M24 8 h16 M20 16 h24 l4 30 H16 Z M32 24 a9 12 0 1 0 0.1 0 M22 54 h20',
  dagger: 'M44 6 L56 18 L30 44 L20 34 Z M16 38 l10 10 M12 52 l6-6 8 8 -6 6 Z',
  compass: 'M32 6 a26 26 0 1 0 0.1 0 Z M42 22 L36 36 L22 42 L28 28 Z',
  crown: 'M8 48 L12 18 L26 34 L32 12 L38 34 L52 18 L56 48 Z M10 54 h44 v6 H10 Z',
};

export function iconSvg(name, color = '#e8eef4', size = 34) {
  const path = ICON_PATHS[name] || ICON_PATHS.blade;
  const strokeOnly = ['wind', 'map', 'coin', 'anchor', 'compass'].includes(name);
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">` +
    `<path d="${path}" fill="${strokeOnly ? 'none' : color}" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

// Creature silhouettes: layered shapes per body plan, tinted by enemy color.
export function creatureSvg(shape, color, size = 150) {
  const dark = shade(color, -45), light = shade(color, 35);
  const eyes = (x1, x2, y, r = 4) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff7d6"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff7d6"/>` +
    `<circle cx="${x1}" cy="${y}" r="${r / 2}" fill="#14181f"/><circle cx="${x2}" cy="${y}" r="${r / 2}" fill="#14181f"/>`;
  const bodies = {
    ghost: `<path d="M60 18 C38 18 26 38 26 62 L26 104 L40 92 L52 104 L64 92 L76 104 L90 92 L94 104 L94 62 C94 38 82 18 60 18Z" fill="${color}" opacity="0.92"/>
      <path d="M38 44 C46 34 74 34 82 44" stroke="${dark}" stroke-width="5" fill="none"/>${eyes(48, 72, 56, 5)}
      <ellipse cx="60" cy="76" rx="8" ry="11" fill="${dark}"/>`,
    crab: `<ellipse cx="60" cy="72" rx="38" ry="26" fill="${color}"/>
      <circle cx="20" cy="46" r="17" fill="${dark}"/><circle cx="100" cy="46" r="17" fill="${dark}"/>
      <path d="M28 92 l-16 14 M44 98 l-8 16 M76 98 l8 16 M92 92 l16 14" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
      <path d="M46 52 v-16 M74 52 v-16" stroke="${dark}" stroke-width="5"/>${eyes(46, 74, 32, 6)}
      <path d="M42 78 q18 10 36 0" stroke="${dark}" stroke-width="5" fill="none"/>`,
    cultist: `<path d="M60 10 L88 104 L32 104Z" fill="${dark}"/>
      <circle cx="60" cy="42" r="19" fill="${color}"/>${eyes(53, 67, 42, 4)}
      <path d="M34 84 q26 -14 52 0" stroke="${light}" stroke-width="6" fill="none"/>
      <circle cx="60" cy="72" r="7" fill="${light}"/>`,
    eel: `<path d="M14 88 C34 60 30 40 52 30 C74 20 96 34 100 54 C84 50 74 58 76 72 C60 60 40 70 30 96Z" fill="${color}"/>
      <circle cx="92" cy="46" r="6" fill="#fff7d6"/><circle cx="92" cy="46" r="3" fill="#14181f"/>
      <path d="M100 56 l10 4 -10 6" fill="${light}"/><circle cx="52" cy="46" r="8" fill="${light}" opacity="0.8"/>`,
    golem: `<rect x="34" y="34" width="52" height="58" rx="10" fill="${color}"/>
      <rect x="42" y="10" width="36" height="30" rx="8" fill="${dark}"/>${eyes(52, 68, 25, 4)}
      <rect x="8" y="40" width="24" height="48" rx="10" fill="${dark}"/><rect x="88" y="40" width="24" height="48" rx="10" fill="${dark}"/>
      <rect x="40" y="92" width="16" height="20" fill="${dark}"/><rect x="64" y="92" width="16" height="20" fill="${dark}"/>
      <circle cx="60" cy="62" r="11" fill="${light}"/>`,
    bird: `<ellipse cx="60" cy="66" rx="26" ry="34" fill="${color}"/>
      <path d="M36 54 C14 40 8 20 12 8 C28 18 38 34 40 50Z" fill="${dark}"/>
      <path d="M84 54 C106 40 112 20 108 8 C92 18 82 34 80 50Z" fill="${dark}"/>
      <circle cx="60" cy="34" r="17" fill="${light}"/>${eyes(53, 67, 32, 4)}
      <path d="M54 42 L66 42 L60 54Z" fill="#f0b13c"/>`,
    mirror: `<ellipse cx="60" cy="52" rx="34" ry="44" fill="${light}" opacity="0.9"/>
      <ellipse cx="60" cy="52" rx="26" ry="36" fill="${color}" opacity="0.75"/>
      <path d="M42 26 L70 76 M58 20 L82 58" stroke="#ffffff" stroke-width="5" opacity="0.65"/>
      ${eyes(50, 70, 48, 5)}<path d="M48 68 q12 8 24 0" stroke="${dark}" stroke-width="5" fill="none"/>
      <path d="M44 100 h32 l4 12 H40Z" fill="${dark}"/>`,
    serpent: `<path d="M18 100 C18 66 58 84 58 54 C58 30 84 30 92 14 L104 24 C94 44 74 40 74 58 C74 88 34 76 34 104Z" fill="${color}"/>
      <circle cx="96" cy="20" r="5" fill="#fff7d6"/><path d="M104 26 l14 2 -12 7" fill="${dark}"/>
      <path d="M30 92 q14 -8 28 0 M44 70 q14 -8 28 0" stroke="${dark}" stroke-width="5" fill="none"/>`,
    knight: `<path d="M38 104 L44 48 h32 L82 104Z" fill="${dark}"/>
      <path d="M42 44 a18 20 0 0 1 36 0 v10 H42Z" fill="${color}"/>
      <rect x="50" y="38" width="20" height="6" fill="#14181f"/>
      <path d="M60 12 q14 10 8 24 q-10 -8 -8 -24" fill="${light}"/>
      <path d="M86 30 L104 92" stroke="${light}" stroke-width="7" stroke-linecap="round"/>
      <path d="M18 52 h24 v34 q-12 12 -24 0Z" fill="${color}"/><circle cx="30" cy="66" r="6" fill="${dark}"/>`,
    husk: `<path d="M60 12 C40 12 32 30 34 52 L28 104 h64 L86 52 C88 30 80 12 60 12Z" fill="${color}"/>
      <ellipse cx="60" cy="40" rx="15" ry="19" fill="${dark}"/>${eyes(54, 66, 38, 4)}
      <ellipse cx="60" cy="54" rx="6" ry="9" fill="#14181f"/>
      <path d="M36 76 q24 12 48 0 M40 92 q20 10 40 0" stroke="${dark}" stroke-width="5" fill="none"/>`,
    jelly: `<path d="M24 58 a36 34 0 0 1 72 0 q-12 10 -24 0 q-12 10 -24 0 q-12 10 -24 0Z" fill="${color}" opacity="0.9"/>
      <path d="M36 62 q-6 22 4 40 M54 64 q-4 24 4 42 M72 64 q4 24 -2 42 M88 62 q6 22 -4 40" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${eyes(48, 72, 44, 5)}<circle cx="60" cy="30" r="8" fill="${light}" opacity="0.8"/>`,
    hunter: `<path d="M60 8 L86 104 L34 104Z" fill="${dark}"/>
      <circle cx="60" cy="38" r="17" fill="${color}"/>${eyes(53, 67, 38, 4)}
      <path d="M84 20 q22 30 0 66" stroke="${light}" stroke-width="6" fill="none"/>
      <path d="M84 20 L84 86 M60 54 h34" stroke="${light}" stroke-width="3"/>`,
    skeleton: `<circle cx="60" cy="34" r="24" fill="${color}"/>
      <circle cx="50" cy="34" r="7" fill="#14181f"/><circle cx="70" cy="34" r="7" fill="#14181f"/>
      <path d="M52 52 h16 M56 52 v8 M64 52 v8" stroke="#14181f" stroke-width="4"/>
      <path d="M60 62 v42 M38 74 q22 10 44 0 M40 88 q20 10 40 0 M42 102 q18 8 36 0" stroke="${color}" stroke-width="7" fill="none"/>
      <path d="M36 70 L16 92 M84 70 L104 92" stroke="${color}" stroke-width="7" stroke-linecap="round"/>`,
    leviathan: `<path d="M8 76 C20 40 60 24 92 40 L112 22 L106 52 C114 74 96 98 66 102 C34 106 12 96 8 76Z" fill="${color}"/>
      <circle cx="92" cy="52" r="7" fill="#fff7d6"/><circle cx="92" cy="52" r="3.5" fill="#14181f"/>
      <path d="M78 74 q16 10 30 2 M84 82 l4 10 M96 80 l4 10" stroke="#fff7d6" stroke-width="5" fill="none"/>
      <path d="M30 44 q10 -22 30 -26 q-4 18 -14 28Z" fill="${dark}"/>`,
    revenant: `<path d="M60 14 C42 14 34 32 36 54 L30 104 h60 L84 54 C86 32 78 14 60 14Z" fill="${dark}"/>
      <circle cx="60" cy="40" r="16" fill="${color}"/>${eyes(54, 66, 40, 4)}
      <path d="M34 70 l-18 -12 M38 86 l-20 -4 M86 70 l18 -12 M82 86 l20 -4" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`,
    king: `<path d="M36 106 L42 52 h36 L84 106Z" fill="${dark}"/>
      <circle cx="60" cy="40" r="18" fill="${color}"/>${eyes(53, 67, 40, 4)}
      <path d="M40 26 L44 8 L54 20 L60 4 L66 20 L76 8 L80 26Z" fill="#f0d13c"/>
      <path d="M88 36 L102 96" stroke="${light}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="88" cy="32" r="8" fill="${light}"/>
      <path d="M44 72 q16 10 32 0" stroke="${light}" stroke-width="6" fill="none"/>`,
    queen: `<path d="M60 44 L92 108 L28 108Z" fill="${dark}"/>
      <circle cx="60" cy="34" r="17" fill="${color}"/>${eyes(53, 67, 34, 4)}
      <path d="M42 22 L46 4 L56 16 L60 0 L64 16 L74 4 L78 22Z" fill="#e8eef4"/>
      <ellipse cx="92" cy="58" rx="15" ry="22" fill="${light}" opacity="0.85"/>
      <path d="M84 44 L100 72" stroke="#fff" stroke-width="4" opacity="0.7"/>`,
  };
  return `<svg viewBox="0 0 120 116" width="${size}" height="${Math.round(size * 0.97)}" aria-hidden="true">${bodies[shape] || bodies.ghost}</svg>`;
}

export function heroSvg(classId, color, size = 150) {
  const dark = shade(color, -50), light = shade(color, 40);
  const prop = {
    oracle: `<circle cx="94" cy="52" r="15" fill="${light}" opacity="0.9"/><circle cx="94" cy="52" r="7" fill="#0e2a38"/>`,
    warden: `<path d="M92 24 C100 38 108 44 108 56 a14 14 0 1 1 -28 0 C80 44 86 36 92 24Z" fill="#f0913c"/><rect x="88" y="66" width="8" height="34" fill="${dark}"/>`,
    thorn: `<path d="M92 100 C92 70 98 44 112 26 L116 30 C104 48 100 74 102 100Z" fill="${color}"/><path d="M96 58 L78 48 L84 64Z" fill="${dark}"/>`,
  }[classId] || '';
  return `<svg viewBox="0 0 120 116" width="${size}" height="${Math.round(size * 0.97)}" aria-hidden="true">
    <path d="M56 30 L84 108 L28 108Z" fill="${dark}"/>
    <path d="M56 30 L72 108 L40 108Z" fill="${color}" opacity="0.55"/>
    <circle cx="56" cy="34" r="17" fill="#f2d5b8"/>
    <path d="M38 34 a18 18 0 0 1 36 0 l-4 -14 h-28Z" fill="${dark}"/>
    <circle cx="50" cy="35" r="3" fill="#14181f"/><circle cx="62" cy="35" r="3" fill="#14181f"/>
    <path d="M50 45 q6 4 12 0" stroke="#14181f" stroke-width="3" fill="none"/>
    <path d="M70 62 q16 2 22 -8" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${prop}</svg>`;
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = v => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
