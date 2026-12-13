// All artwork is hand-drawn inline SVG generated here — no external assets.
const P = {
  shears: '<circle cx="30" cy="72" r="11"/><circle cx="30" cy="30" r="11"/><path d="M38 64 L82 22 M38 38 L82 80"/>',
  bark: '<path d="M32 14 V86 M50 10 V90 M68 14 V86"/><path d="M32 34 q9 6 18 0 M50 62 q9 6 18 0"/>',
  sprout: '<path d="M50 88 V52"/><path d="M50 52 C34 52 24 40 24 24 C40 24 50 34 50 52 Z"/><path d="M50 44 C50 28 60 18 76 18 C76 34 66 44 50 44 Z"/>',
  thorn: '<path d="M50 90 C46 60 46 34 58 12"/><path d="M50 62 L30 52 M52 40 L74 30 M49 78 L28 74"/>',
  vine: '<path d="M20 84 C20 50 44 66 50 40 C55 18 78 26 80 14"/><circle cx="30" cy="62" r="6"/><circle cx="66" cy="34" r="6"/>',
  shard: '<path d="M50 8 L76 62 L50 92 L24 62 Z"/><path d="M50 8 V92 M24 62 H76"/>',
  hook: '<path d="M66 10 V54 a20 20 0 1 1 -40 0"/><path d="M66 10 L50 26"/>',
  pollen: '<circle cx="50" cy="50" r="13"/><path d="M50 14 V28 M50 72 V86 M14 50 H28 M72 50 H86 M25 25 L35 35 M65 65 L75 75 M75 25 L65 35 M35 65 L25 75"/>',
  drop: '<path d="M50 10 C50 10 24 44 24 62 a26 26 0 0 0 52 0 C76 44 50 10 50 10 Z"/>',
  sun: '<circle cx="50" cy="50" r="18"/><path d="M50 8 V20 M50 80 V92 M8 50 H20 M80 50 H92 M20 20 L29 29 M71 71 L80 80 M80 20 L71 29 M29 71 L20 80"/>',
  rain: '<path d="M28 44 a16 16 0 0 1 4-31 a20 20 0 0 1 38 6 a14 14 0 0 1 4 25 Z"/><path d="M32 60 l-5 14 M52 60 l-5 14 M72 60 l-5 14"/>',
  sap: '<path d="M50 14 C50 14 30 42 30 58 a20 20 0 0 0 40 0 C70 42 50 14 50 14 Z"/><path d="M42 62 a8 8 0 0 0 8 8"/>',
  mist: '<path d="M16 34 H72 M26 52 H84 M16 70 H64"/>',
  cloud: '<path d="M28 70 a16 16 0 0 1 -2-31 a22 22 0 0 1 42-4 a15 15 0 0 1 8 35 Z"/>',
  dome: '<path d="M14 84 a36 36 0 0 1 72 0 Z"/><path d="M50 48 V84 M30 58 q20 10 40 0"/>',
  lance: '<path d="M22 78 L74 26"/><path d="M62 14 L86 14 L86 38 Z"/><path d="M22 78 L14 86"/>',
  volley: '<path d="M18 82 L58 22 M40 86 L74 30 M64 88 L88 42"/><path d="M58 22 l-14 2 8 12 M74 30 l-14 2 8 12 M88 42 l-14 2 8 12"/>',
  scythe: '<path d="M34 90 C40 56 44 34 52 16"/><path d="M52 16 C68 8 84 14 90 28 C74 30 60 26 52 16 Z"/>',
  bloom: '<circle cx="50" cy="50" r="10"/><path d="M50 14 a12 14 0 0 1 0 26 a12 14 0 0 1 0-26 M50 86 a12 14 0 0 1 0-26 a12 14 0 0 1 0 26 M14 50 a14 12 0 0 1 26 0 a14 12 0 0 1-26 0 M86 50 a14 12 0 0 1-26 0 a14 12 0 0 1 26 0"/>',
  sting: '<path d="M50 8 L64 52 L50 92 L36 52 Z"/><path d="M36 52 H64"/>',
  compost: '<path d="M24 40 H76 L70 88 H30 Z"/><path d="M38 40 a12 12 0 0 1 24 0"/><circle cx="50" cy="64" r="7"/>',
  spring: '<path d="M24 84 C44 84 30 66 50 66 C70 66 56 48 76 48"/><path d="M76 48 C70 34 78 22 90 18"/><circle cx="24" cy="84" r="5"/>',
  bag: '<path d="M32 30 H68 L76 88 H24 Z"/><path d="M38 30 a12 12 0 0 1 24 0"/><path d="M50 52 V72 M40 62 H60"/>',
  canopy: '<path d="M12 56 a38 30 0 0 1 76 0 Z"/><path d="M50 26 V88 M32 40 q-4 22 -10 34 M68 40 q4 22 10 34"/>',
  wall: '<path d="M14 30 H86 M14 56 H86 M14 82 H86"/><path d="M38 16 V30 M64 16 V30 M26 42 V56 M52 42 V56 M78 42 V56 M38 68 V82 M64 68 V82"/>',
  roots: '<path d="M50 12 V40"/><path d="M50 40 C40 54 26 58 16 78 M50 40 V84 M50 40 C60 54 74 58 84 78"/><path d="M34 58 C28 68 26 76 26 86 M66 58 C72 68 74 76 74 86"/>',
  garden: '<path d="M16 88 H84"/><path d="M30 88 V58 M50 88 V48 M70 88 V58"/><circle cx="30" cy="48" r="9"/><circle cx="50" cy="36" r="11"/><circle cx="70" cy="48" r="9"/>',
  root: '<path d="M50 10 C46 34 54 44 44 62 C36 76 24 80 14 88 M50 10 C58 30 48 48 60 64 C68 76 78 82 88 86 M50 10 V90"/>',
  storm: '<path d="M54 8 L28 54 H48 L40 92 L76 42 H54 Z"/>',
  log: '<rect x="16" y="34" width="68" height="34" rx="17"/><circle cx="34" cy="51" r="10"/><circle cx="34" cy="51" r="4"/>',
  coin: '<circle cx="50" cy="50" r="34"/><path d="M50 30 V70 M62 38 a12 9 0 1 0 0 16 a12 9 0 1 1 0 16"/>',
  engine: '<circle cx="50" cy="50" r="16"/><path d="M50 12 V26 M50 74 V88 M12 50 H26 M74 50 H88 M23 23 L33 33 M67 67 L77 77 M77 23 L67 33 M33 67 L23 77"/>',
  bee: '<ellipse cx="50" cy="58" rx="20" ry="26"/><path d="M34 48 H66 M33 64 H67"/><path d="M38 36 C26 22 12 24 12 34 C12 44 28 44 38 40 M62 36 C74 22 88 24 88 34 C88 44 72 44 62 40"/>',
  fountain: '<path d="M50 88 V52"/><path d="M22 66 a28 14 0 0 0 56 0 Z"/><path d="M50 52 C38 40 30 34 20 34 M50 52 C50 36 50 26 50 16 M50 52 C62 40 70 34 80 34"/>',
  mirror: '<rect x="28" y="10" width="44" height="64" rx="20"/><path d="M50 74 V90 M36 90 H64"/><path d="M40 30 L58 52"/>',
  can: '<path d="M30 40 H66 L72 86 H24 Z"/><path d="M66 48 L88 30 M88 30 l6 10"/><path d="M30 52 C18 52 14 62 20 72"/>',
  seed: '<path d="M50 12 C72 30 76 58 50 88 C24 58 28 30 50 12 Z"/><path d="M50 30 V72"/>',
  heart: '<path d="M50 86 C20 62 14 44 22 30 C30 16 48 18 50 34 C52 18 70 16 78 30 C86 44 80 62 50 86 Z"/>',
  dial: '<path d="M16 78 a38 38 0 0 1 68 0 Z"/><path d="M50 78 L50 34 L68 78"/><path d="M24 62 l6 4 M76 62 l-6 4"/>',
  pouch: '<path d="M38 22 H62 L74 52 a24 24 0 0 1-48 0 Z"/><path d="M38 22 q12 10 24 0"/>',
  trowel: '<path d="M50 88 L30 44 H70 Z"/><path d="M50 44 V24"/><rect x="38" y="10" width="24" height="14" rx="6"/>',
  ribbon: '<circle cx="50" cy="36" r="18"/><path d="M38 50 L28 88 L48 74 L62 90 L60 50"/>',
  knife: '<path d="M24 76 C44 70 66 48 80 16 C84 44 66 72 36 84 Z"/><path d="M24 76 L14 88"/>',
  ring: '<circle cx="50" cy="62" r="26"/><path d="M38 38 L50 14 L62 38 L50 48 Z"/>',
  lantern: '<rect x="32" y="26" width="36" height="52" rx="8"/><path d="M42 26 a8 10 0 0 1 16 0 M32 78 H68"/><circle cx="50" cy="52" r="10"/>',
  apple: '<path d="M50 34 C40 20 16 26 16 52 C16 76 36 90 50 84 C64 90 84 76 84 52 C84 26 60 20 50 34 Z"/><path d="M50 34 C50 22 56 14 68 12"/>',
  flask: '<path d="M42 12 H58 M46 12 V36 L28 72 a10 10 0 0 0 9 15 h26 a10 10 0 0 0 9-15 L54 36 V12"/><path d="M34 62 H66"/>',
  swords: '<path d="M20 20 L72 72 M80 20 L28 72"/><path d="M14 14 l12 2 -2 12 M86 14 l-12 2 2 12 M66 78 l8 8 M34 78 l-8 8"/>',
  horns: '<path d="M22 16 C16 44 30 62 50 62 C70 62 84 44 78 16 C70 36 62 44 50 44 C38 44 30 36 22 16 Z"/><circle cx="38" cy="76" r="5"/><circle cx="62" cy="76" r="5"/>',
  question: '<path d="M34 34 a16 16 0 1 1 24 14 c-6 4-8 8-8 16"/><circle cx="50" cy="82" r="5"/>',
  leaf: '<path d="M84 16 C44 18 20 40 18 82 C60 80 82 56 84 16 Z"/><path d="M18 82 C34 58 54 38 80 22"/>',
  chest: '<rect x="14" y="38" width="72" height="44" rx="6"/><path d="M14 56 H86 M42 38 V82 M58 38 V82"/><rect x="42" y="50" width="16" height="16" rx="3"/>',
  crown: '<path d="M14 74 L20 32 L40 52 L50 24 L60 52 L80 32 L86 74 Z"/><path d="M14 86 H86"/>',
  shield: '<path d="M50 10 L80 20 V48 C80 70 66 84 50 92 C34 84 20 70 20 48 V20 Z"/>',
  sword: '<path d="M24 76 L68 32"/><path d="M56 14 L86 14 L86 44 Z"/><path d="M24 76 l-8 8 M36 62 l10 10"/>',
  bolt: '<path d="M54 6 L26 56 H46 L38 94 L76 40 H54 Z"/>',
  skull: '<path d="M28 78 V52 a22 22 0 0 1 44 0 V78"/><circle cx="40" cy="56" r="6"/><circle cx="60" cy="56" r="6"/><path d="M40 78 V90 M50 78 V90 M60 78 V90"/>',
  up: '<path d="M50 84 V24 M26 46 L50 20 L74 46"/>',
  down: '<path d="M50 16 V76 M26 54 L50 80 L74 54"/>',
  star: '<path d="M50 10 L61 38 L90 40 L67 58 L75 88 L50 71 L25 88 L33 58 L10 40 L39 38 Z"/>',
};
export function icon(name, cls = '') {
  return `<svg class="icon ${cls}" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.star}</svg>`;
}

// Creature portraits: bold silhouettes with one memorable feature each.
export function enemyArt(id, hue, phase = 1) {
  const main = `hsl(${hue} 55% 46%)`, dark = `hsl(${hue} 60% 26%)`, light = `hsl(${hue} 75% 72%)`;
  const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff7e6"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="#14231f"/>`;
  const bodies = {
    'aphid': `<ellipse cx="100" cy="118" rx="52" ry="46" fill="${main}"/><ellipse cx="62" cy="66" rx="38" ry="16" fill="${light}" opacity=".75" transform="rotate(-24 62 66)"/><ellipse cx="140" cy="66" rx="38" ry="16" fill="${light}" opacity=".75" transform="rotate(24 140 66)"/><path d="M84 78 q-8-24-24-32 M116 78 q8-24 24-32" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>${eye(84, 112)}${eye(116, 112)}<path d="M88 138 q12 8 24 0" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M56 150 l-18 22 M144 150 l18 22" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>`,
    'bramble-hound': `<path d="M38 150 L52 92 L78 66 L128 62 L162 84 L168 118 L146 150 Z" fill="${main}"/><path d="M52 92 L30 66 L58 62 M78 66 L66 36 L94 56 M128 62 L132 32 L148 58" fill="${dark}"/><path d="M146 92 L186 104 L150 122 Z" fill="${light}"/>${eye(132, 88, 7)}<circle cx="182" cy="105" r="6" fill="#14231f"/><path d="M60 150 v26 M92 150 v26 M132 150 v26" stroke="${dark}" stroke-width="11" stroke-linecap="round"/><path d="M40 104 l-26-14" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>`,
    'rust-mantis': `<path d="M100 176 L92 96 L108 96 Z" fill="${main}"/><path d="M100 96 L72 44 L100 30 L128 44 Z" fill="${main}"/><path d="M76 84 C44 70 30 44 38 18 C58 34 72 54 84 74 Z" fill="${light}"/><path d="M124 84 C156 70 170 44 162 18 C142 34 128 54 116 74 Z" fill="${light}"/>${eye(86, 52, 8)}${eye(114, 52, 8)}<path d="M92 176 l-30 14 M108 176 l30 14 M96 140 l-40 8 M104 140 l40 8" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>`,
    'pane-snail': `<path d="M30 162 C30 128 62 118 96 122 L150 122 C172 122 182 140 178 162 Z" fill="${main}"/><rect x="44" y="34" width="104" height="96" rx="14" fill="${light}" opacity=".55" stroke="${dark}" stroke-width="7"/><path d="M96 34 V130 M44 82 H148" stroke="${dark}" stroke-width="6"/><path d="M150 122 q26-34 14-58 M168 122 q30-22 34-48" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>${eye(164, 60, 7)}${eye(202, 70, 7)}`,
    'sporecap': `<path d="M34 96 a66 52 0 0 1 132 0 Z" fill="${main}"/><circle cx="70" cy="66" r="11" fill="${light}"/><circle cx="122" cy="52" r="14" fill="${light}"/><circle cx="140" cy="80" r="8" fill="${light}"/><path d="M76 96 h48 l8 72 h-64 Z" fill="#f3e5c8"/>${eye(88, 124)}${eye(112, 124)}<ellipse cx="100" cy="148" rx="10" ry="7" fill="${dark}"/><circle cx="36" cy="128" r="7" fill="${light}" opacity=".8"/><circle cx="168" cy="118" r="9" fill="${light}" opacity=".8"/>`,
    'irrigation-golem': `<rect x="58" y="66" width="84" height="92" rx="16" fill="${main}"/><rect x="74" y="28" width="52" height="44" rx="12" fill="${dark}"/>${eye(90, 50)}${eye(110, 50)}<path d="M58 88 L24 66 M142 88 L176 66" stroke="${dark}" stroke-width="13" stroke-linecap="round"/><circle cx="20" cy="62" r="13" fill="${light}"/><circle cx="180" cy="62" r="13" fill="${light}"/><path d="M78 158 v24 M122 158 v24" stroke="${dark}" stroke-width="13" stroke-linecap="round"/><circle cx="100" cy="112" r="17" fill="${light}"/><path d="M100 95 V129 M83 112 H117" stroke="${dark}" stroke-width="6"/>`,
    'netting-wraith': `<path d="M100 18 C140 18 156 56 152 104 L164 178 L132 152 L112 182 L94 150 L72 180 L56 148 L38 174 L48 100 C44 54 62 18 100 18 Z" fill="${main}" opacity=".92"/><path d="M58 60 L146 130 M146 60 L58 130 M100 30 V160 M52 96 H150" stroke="${light}" stroke-width="4" opacity=".65"/>${eye(82, 78, 8)}${eye(118, 78, 8)}<ellipse cx="100" cy="112" rx="12" ry="17" fill="#14231f"/>`,
    'copper-slug': `<path d="M24 164 C24 124 66 106 108 110 C150 114 178 132 178 164 Z" fill="${main}"/><circle cx="76" cy="104" r="34" fill="${dark}"/><circle cx="76" cy="104" r="21" fill="${light}"/><circle cx="76" cy="104" r="10" fill="${dark}"/><path d="M150 116 q18-30 8-52 M168 124 q26-20 30-44" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>${eye(158, 60, 7)}${eye(198, 76, 7)}<circle cx="126" cy="140" r="10" fill="#e8b84b"/><path d="M126 133 v14" stroke="#9a6b14" stroke-width="4"/>`,
    'seedvault-beetle': `<ellipse cx="100" cy="116" rx="64" ry="58" fill="${main}"/><path d="M100 58 V174 M52 84 q48 22 96 0 M48 138 q52 24 104 0" stroke="${dark}" stroke-width="6" fill="none"/><rect x="84" y="96" width="32" height="38" rx="7" fill="#e8b84b"/><circle cx="100" cy="110" r="7" fill="#7a5410"/><path d="M100 117 v9" stroke="#7a5410" stroke-width="6"/>${eye(72, 76, 6)}${eye(128, 76, 6)}<path d="M44 140 l-26 20 M156 140 l26 20 M48 96 L20 84 M152 96 L180 84" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>`,
    'hornet-herald': `<ellipse cx="100" cy="122" rx="40" ry="54" fill="${main}"/><path d="M64 104 h72 M62 132 h76 M70 158 h60" stroke="${dark}" stroke-width="11"/><ellipse cx="54" cy="64" rx="42" ry="17" fill="${light}" opacity=".8" transform="rotate(-28 54 64)"/><ellipse cx="146" cy="64" rx="42" ry="17" fill="${light}" opacity=".8" transform="rotate(28 146 64)"/><circle cx="100" cy="58" r="27" fill="${dark}"/>${eye(88, 56, 7)}${eye(112, 56, 7)}<path d="M100 176 l-9 22 h18 Z" fill="${dark}"/>`,
    'orchard-bailiff': `<path d="M64 182 L72 92 L128 92 L136 182 Z" fill="${dark}"/><circle cx="100" cy="58" r="34" fill="${main}"/><path d="M62 44 h76 l-8-22 h-60 Z" fill="#14231f"/>${eye(86, 58, 7)}${eye(114, 58, 7)}<path d="M84 80 q16-8 32 0" stroke="#14231f" stroke-width="6" fill="none"/><path d="M128 104 L176 66 M176 66 l10-26 M176 66 l24 8" stroke="${light}" stroke-width="9" stroke-linecap="round"/><rect x="34" y="100" width="34" height="46" rx="4" fill="#f3e5c8"/><path d="M42 114 h18 M42 126 h18 M42 138 h12" stroke="${dark}" stroke-width="4"/>`,
    'pruning-engine': `<rect x="46" y="74" width="108" height="84" rx="18" fill="${main}"/><circle cx="100" cy="116" r="30" fill="${dark}"/><circle cx="100" cy="116" r="13" fill="${light}"/><path d="M62 74 L30 22 M84 74 L66 14 M116 74 L134 14 M138 74 L170 22" stroke="${light}" stroke-width="10" stroke-linecap="round"/>${eye(76, 92, 6)}${eye(124, 92, 6)}<path d="M56 158 l-14 28 M144 158 l14 28" stroke="${dark}" stroke-width="12" stroke-linecap="round"/><circle cx="40" cy="190" r="11" fill="${dark}"/><circle cx="160" cy="190" r="11" fill="${dark}"/>`,
    'glass-warden': `<path d="M100 14 L146 62 L136 168 L64 168 L54 62 Z" fill="${main}" opacity=".9"/><path d="M100 14 V168 M54 62 H146 M64 168 L100 96 L136 168" stroke="${light}" stroke-width="5" fill="none" opacity=".8"/><path d="M62 40 L24 8 L44 58 M138 40 L176 8 L156 58" fill="${dark}"/>${eye(82, 84, 9)}${eye(118, 84, 9)}<path d="M78 126 q22 ${phase === 2 ? '-14' : '12'} 44 0" stroke="#14231f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M56 110 L14 146 M144 110 L186 146" stroke="${dark}" stroke-width="13" stroke-linecap="round"/><circle cx="100" cy="150" r="12" fill="${phase === 2 ? '#e04f3f' : '#e8b84b'}"/>`,
  };
  return `<svg class="creature" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="186" rx="62" ry="11" fill="rgba(0,0,0,.35)"/>${bodies[id] || bodies.aphid}</svg>`;
}

export function keeperArt() {
  return `<svg class="creature keeper" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="188" rx="54" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M66 186 L76 104 L124 104 L134 186 Z" fill="#1d5c4d"/>
    <path d="M76 104 L100 186 L124 104" fill="#2a7a63"/>
    <circle cx="100" cy="66" r="32" fill="#f0c8a0"/>
    <path d="M58 58 a42 30 0 0 1 84 0 Z" fill="#d9a441"/>
    <rect x="48" y="54" width="104" height="11" rx="5" fill="#b9822e"/>
    <circle cx="88" cy="70" r="4.5" fill="#14231f"/><circle cx="112" cy="70" r="4.5" fill="#14231f"/>
    <path d="M88 86 q12 8 24 0" stroke="#14231f" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M76 116 L38 146 M124 116 L162 92" stroke="#1d5c4d" stroke-width="15" stroke-linecap="round"/>
    <path d="M158 98 L190 52 M158 98 L196 78" stroke="#e8e2d0" stroke-width="7" stroke-linecap="round"/><circle cx="154" cy="104" r="8" fill="none" stroke="#e8b84b" stroke-width="6"/><circle cx="148" cy="90" r="8" fill="none" stroke="#e8b84b" stroke-width="6"/>
    <rect x="24" y="140" width="30" height="38" rx="6" fill="#8a5a2b"/>
    <path d="M84 132 h32" stroke="#e8b84b" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}

export function glasshouseBackdrop() {
  // Arched glass panes + hanging plants, drawn once behind every screen.
  let panes = '';
  for (let i = 0; i < 7; i++) {
    const x = 40 + i * 185;
    panes += `<path d="M${x} 720 V300 a82 190 0 0 1 164 0 V720" fill="none" stroke="rgba(190,240,220,.13)" stroke-width="5"/>`;
    panes += `<path d="M${x + 82} 118 V720" stroke="rgba(190,240,220,.07)" stroke-width="4"/>`;
  }
  let leaves = '';
  const spots = [[90, 60], [300, 34], [560, 52], [820, 30], [1060, 56], [1210, 40], [180, 110], [700, 96], [980, 108]];
  for (const [x, y] of spots) leaves += `<path d="M${x} 0 q6 ${y} -8 ${y + 46} M${x} 0 q-22 ${y * 0.7} -34 ${y + 30} M${x} 0 q24 ${y * 0.7} 34 ${y + 26}" stroke="rgba(70,170,120,.5)" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${x - 8}" cy="${y + 48}" r="9" fill="rgba(90,200,140,.55)"/><circle cx="${x - 36}" cy="${y + 32}" r="7" fill="rgba(90,200,140,.45)"/><circle cx="${x + 36}" cy="${y + 28}" r="7" fill="rgba(90,200,140,.45)"/>`;
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${panes}${leaves}</svg>`;
}
