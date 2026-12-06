import { STICKER_METADATA, type StickerMetadata } from '@huddle/shared';

function wrapSticker(inner: string, viewBox = '0 0 120 120'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="120" height="120" fill="none">${inner}</svg>`;
}

const INK = '#26372C';
const FOREST = '#24553C';
const GREEN = '#347A58';
const SAGE = '#82B99A';
const MINT = '#C3E1CD';
const CREAM = '#FAF5E4';
const YELLOW = '#FEF3B8';
const GOLD = '#F5C451';
const PINK = '#FCDCE4';
const CORAL = '#E67A63';
const LAVENDER = '#E6DDF8';
const BLUE = '#D7ECFA';

const STICKER_SVG_MAP: Record<string, string> = {
  // 1. Hearts & Love
  'heart-warm': wrapSticker(`
    <circle cx="60" cy="60" r="50" fill="#FFFDF8" stroke="${MINT}" stroke-width="4"/>
    <path d="M60 91C58 91 56 90 54.5 88.6C37 73 24 59.5 24 44.5C24 33.5 32.5 25 43.2 25C50 25 56 28.5 60 33.8C64 28.5 70 25 76.8 25C87.5 25 96 33.5 96 44.5C96 59.5 83 73 65.5 88.6C64 90 62 91 60 91Z" fill="${CORAL}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M36 42C36 37 39.5 33.5 44 33" stroke="#FFFDF8" stroke-width="3.5" stroke-linecap="round"/>
  `),
  'heart-double': wrapSticker(`
    <path d="M47 84C31 70 20 58 20 45C20 36 27 29 36 29C42 29 46.5 32 49 36.5C51.5 32 56 29 62 29C71 29 78 36 78 45C78 58 67 70 51 84C49.8 85 48.2 85 47 84Z" fill="${PINK}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M77 92C65 81 56 72 56 62C56 55 61.5 50 68 50C72.5 50 76 52.5 78 56C80 52.5 83.5 50 88 50C94.5 50 100 55 100 62C100 72 91 81 79 92C78.4 92.6 77.6 92.6 77 92Z" fill="${SAGE}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
  `),
  'heart-envelope': wrapSticker(`
    <rect x="16" y="32" width="88" height="60" rx="12" fill="${CREAM}" stroke="${INK}" stroke-width="3.8"/>
    <path d="M18 38L60 66L102 38" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M60 76C54 70 46 63.5 46 56.5C46 52.2 49.4 49 53.6 49C56.4 49 58.6 50.5 60 52.7C61.4 50.5 63.6 49 66.4 49C70.6 49 74 52.2 74 56.5C74 63.5 66 70 60 76Z" fill="${CORAL}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
  `),
  'heart-badge': wrapSticker(`
    <rect x="14" y="20" width="92" height="80" rx="24" fill="${MINT}" stroke="${INK}" stroke-width="3.8"/>
    <path d="M60 66C52 59 42 51 42 42.5C42 37.5 46 33.5 51 33.5C54.5 33.5 57.5 35.5 60 38.5C62.5 35.5 65.5 33.5 69 33.5C74 33.5 78 37.5 78 42.5C78 51 68 59 60 66Z" fill="${CORAL}" stroke="${INK}" stroke-width="3.4"/>
    <text x="60" y="88" text-anchor="middle" font-family="Nunito Sans, sans-serif" font-size="16" font-weight="800" fill="${FOREST}">HUGS!</text>
  `),
  'heart-arrow': wrapSticker(`
    <path d="M16 86L98 28" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M84 25L101 26L96 42" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M60 80C47 69 36 58 36 47C36 40 41.5 34.5 48.5 34.5C53.2 34.5 57.2 37 60 41C62.8 37 66.8 34.5 71.5 34.5C78.5 34.5 84 40 84 47C84 58 73 69 60 80Z" fill="${PINK}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
  `),
  'heart-hands': wrapSticker(`
    <path d="M60 89C44 75 29 61 29 47C29 37 36.5 30 46 30C52 30 56.8 33 60 37.5C63.2 33 68 30 74 30C83.5 30 91 37 91 47C91 61 76 75 60 89Z" fill="${SAGE}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M22 28L25 20L28 28L36 31L28 34L25 42L22 34L14 31Z" fill="${GOLD}" stroke="${INK}" stroke-width="2.2"/>
    <path d="M96 68L98 62L100 68L106 70L100 72L98 78L96 72L90 70Z" fill="${GOLD}" stroke="${INK}" stroke-width="2.2"/>
  `),

  // 2. Smiley faces & emotions
  'face-happy': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
    <circle cx="44" cy="50" r="4.5" fill="${INK}"/>
    <circle cx="76" cy="50" r="4.5" fill="${INK}"/>
    <circle cx="34" cy="62" r="6" fill="${PINK}"/>
    <circle cx="86" cy="62" r="6" fill="${PINK}"/>
    <path d="M42 68C46 78 74 78 78 68" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `),
  'face-starry': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
    <path d="M43 40L46 47L53 48L48 53L49 60L43 56L37 60L38 53L33 48L40 47Z" fill="${CORAL}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M77 40L80 47L87 48L82 53L83 60L77 56L71 60L72 53L67 48L74 47Z" fill="${CORAL}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M43 70C48 80 72 80 77 70Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
  `),
  'face-laugh': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/>
    <path d="M36 48L48 52L36 56" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M84 48L72 52L84 56" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M40 66C44 82 76 82 80 66Z" fill="${CORAL}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M22 62C16 68 18 76 24 76C29 76 29 68 22 62Z" fill="${BLUE}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M98 62C104 68 102 76 96 76C91 76 91 68 98 62Z" fill="${BLUE}" stroke="${INK}" stroke-width="2.8"/>
  `),
  'face-wink': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${MINT}" stroke="${INK}" stroke-width="4"/>
    <circle cx="44" cy="52" r="4.5" fill="${INK}"/>
    <path d="M69 52C72 47 79 47 82 52" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M44 69C51 77 69 77 76 68" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `),
  'face-blush': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${PINK}" stroke="${INK}" stroke-width="4"/>
    <path d="M37 52C40 47 46 47 49 52" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M71 52C74 47 80 47 83 52" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <ellipse cx="35" cy="64" rx="7" ry="4.5" fill="${CORAL}" opacity="0.55"/>
    <ellipse cx="85" cy="64" rx="7" ry="4.5" fill="${CORAL}" opacity="0.55"/>
    <path d="M49 69C55 75 65 75 71 69" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
  `),
  'face-cool': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${BLUE}" stroke="${INK}" stroke-width="4"/>
    <rect x="26" y="42" width="30" height="18" rx="6" fill="${FOREST}" stroke="${INK}" stroke-width="3.4"/>
    <rect x="64" y="42" width="30" height="18" rx="6" fill="${FOREST}" stroke="${INK}" stroke-width="3.4"/>
    <path d="M56 49H64" stroke="${INK}" stroke-width="3.4"/>
    <path d="M46 72C53 77 67 77 75 70" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `),

  // 3. Stars & Sparkles
  'star-gold': wrapSticker(`
    <path d="M60 14L72.5 41.5L102 45L80 65.5L86 95L60 80.5L34 95L40 65.5L18 45L47.5 41.5Z" fill="${GOLD}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="51" cy="56" r="3.2" fill="${INK}"/>
    <circle cx="69" cy="56" r="3.2" fill="${INK}"/>
    <path d="M54 64C57 68 63 68 66 64" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  `),
  'sparkle-trio': wrapSticker(`
    <path d="M54 18L61 42L85 49L61 56L54 80L47 56L23 49L47 42Z" fill="${YELLOW}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M88 64L92 76L104 80L92 84L88 96L84 84L72 80L84 76Z" fill="${MINT}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M30 74L33 82L41 85L33 88L30 96L27 88L19 85L27 82Z" fill="${PINK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  `),
  'star-shooting': wrapSticker(`
    <path d="M18 82C34 74 48 64 60 52" stroke="${SAGE}" stroke-width="5" stroke-linecap="round"/>
    <path d="M24 94C42 84 56 72 68 60" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>
    <path d="M78 22L85 38L102 40L89 51L93 68L78 59L63 68L67 51L54 40L71 38Z" fill="${GOLD}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
  `),
  'sparkle-burst': wrapSticker(`
    <path d="M60 14L69 36L93 26L82 48L104 58L82 68L93 90L69 80L60 102L51 80L27 90L38 68L16 58L38 48L27 26L51 36Z" fill="${LAVENDER}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <circle cx="60" cy="58" r="14" fill="${YELLOW}" stroke="${INK}" stroke-width="3.2"/>
  `),
  'moon-crescent': wrapSticker(`
    <path d="M74 22C50 22 32 40 32 63C32 84 49 100 71 100C81 100 90 96 96 90C80 91 66 78 66 60C66 43 77 30 91 25C86 23 80 22 74 22Z" fill="${YELLOW}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M84 36L87 43L94 46L87 49L84 56L81 49L74 46L81 43Z" fill="${GOLD}" stroke="${INK}" stroke-width="2.4"/>
  `),
  'crown-sparkle': wrapSticker(`
    <path d="M20 84L16 40L42 58L60 28L78 58L104 40L100 84Z" fill="${GOLD}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <rect x="20" y="84" width="80" height="12" rx="5" fill="${GREEN}" stroke="${INK}" stroke-width="3.6"/>
    <circle cx="60" cy="24" r="5" fill="${PINK}" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="16" cy="36" r="4.5" fill="${MINT}" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="104" cy="36" r="4.5" fill="${MINT}" stroke="${INK}" stroke-width="2.6"/>
  `),

  // 4. Arrows & Pointers
  'arrow-curly': wrapSticker(`
    <path d="M18 82C30 82 38 68 38 56C38 44 26 42 26 52C26 64 46 72 68 62C84 55 92 42 96 34" stroke="${FOREST}" stroke-width="6" stroke-linecap="round"/>
    <path d="M82 32L99 30L96 47" stroke="${FOREST}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  `),
  'arrow-bold': wrapSticker(`
    <path d="M14 48H66V30L104 60L66 90V72H14Z" fill="${MINT}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  `),
  'arrow-loop': wrapSticker(`
    <path d="M88 40C72 22 40 24 30 48C20 72 44 96 72 86C84 82 92 72 94 60" stroke="${CORAL}" stroke-width="6" stroke-linecap="round"/>
    <path d="M74 44L92 44L90 26" stroke="${CORAL}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  `),
  'pointer-pin': wrapSticker(`
    <path d="M60 16C40 16 26 31 26 50C26 75 60 104 60 104C60 104 94 75 94 50C94 31 80 16 60 16Z" fill="${CORAL}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="60" cy="49" r="13" fill="${CREAM}" stroke="${INK}" stroke-width="3.6"/>
  `),
  'arrow-up': wrapSticker(`
    <path d="M24 94C38 68 58 46 84 26" stroke="${GREEN}" stroke-width="6" stroke-linecap="round"/>
    <path d="M64 22L88 22L84 46" stroke="${GREEN}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="24" cy="94" r="7" fill="${YELLOW}" stroke="${INK}" stroke-width="3"/>
  `),
  'pointer-target': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${CREAM}" stroke="${INK}" stroke-width="3.8"/>
    <circle cx="60" cy="60" r="30" fill="${PINK}" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="60" cy="60" r="16" fill="${SAGE}" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="60" cy="60" r="5.5" fill="${INK}"/>
  `),

  // 5. Cute decorations
  'deco-tape': wrapSticker(`
    <path d="M12 40L24 34L96 34L108 40L100 54L108 68L96 74L24 74L12 68L20 54Z" fill="${MINT}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M28 46H92M28 62H92" stroke="${FOREST}" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>
  `),
  'deco-clip': wrapSticker(`
    <path d="M44 26V80C44 92 52 100 62 100C72 100 80 92 80 80V34C80 24 73 18 64 18C55 18 50 24 50 34V74C50 80 54 84 60 84C66 84 70 80 70 74V38" stroke="${GREEN}" stroke-width="6.5" stroke-linecap="round"/>
  `),
  'deco-bow': wrapSticker(`
    <path d="M56 58C38 40 16 34 18 56C20 76 42 70 56 60Z" fill="${PINK}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M64 58C82 40 104 34 102 56C100 76 78 70 64 60Z" fill="${PINK}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M54 64L38 92M66 64L82 92" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="60" cy="59" r="9" fill="${CORAL}" stroke="${INK}" stroke-width="3.6"/>
  `),
  'deco-rainbow': wrapSticker(`
    <path d="M16 86A44 44 0 0 1 104 86" stroke="${CORAL}" stroke-width="10" stroke-linecap="round"/>
    <path d="M26 86A34 34 0 0 1 94 86" stroke="${YELLOW}" stroke-width="10" stroke-linecap="round"/>
    <path d="M36 86A24 24 0 0 1 84 86" stroke="${SAGE}" stroke-width="10" stroke-linecap="round"/>
    <path d="M46 86A14 14 0 0 1 74 86" stroke="${BLUE}" stroke-width="9" stroke-linecap="round"/>
  `),
  'deco-coffee': wrapSticker(`
    <path d="M26 46H82V76C82 88 72 96 54 96C36 96 26 88 26 76Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M82 52H92C98 52 102 56 102 62C102 68 98 72 92 72H82" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M42 32C42 24 48 22 48 16M60 32C60 24 66 22 66 16" stroke="${SAGE}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M54 78C48 73 43 68 43 63C43 60 45.5 58 48.2 58C50.4 58 52.5 59.5 54 61.5C55.5 59.5 57.6 58 59.8 58C62.5 58 65 60 65 63C65 68 60 73 54 78Z" fill="${CORAL}"/>
  `),
  'deco-camera': wrapSticker(`
    <rect x="20" y="16" width="80" height="88" rx="10" fill="${CREAM}" stroke="${INK}" stroke-width="3.8"/>
    <rect x="30" y="26" width="60" height="52" rx="6" fill="${MINT}" stroke="${INK}" stroke-width="3"/>
    <circle cx="48" cy="46" r="8" fill="${YELLOW}"/>
    <path d="M34 72L52 54L66 66L76 58L86 72Z" fill="${GREEN}"/>
    <circle cx="60" cy="91" r="4" fill="${CORAL}"/>
  `),

  // 6. Speech bubbles
  'bubble-yes': wrapSticker(`
    <path d="M18 28C18 21 24 16 32 16H88C96 16 102 21 102 28V68C102 75 96 80 88 80H52L34 96V80H32C24 80 18 75 18 68Z" fill="${MINT}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <text x="60" y="56" text-anchor="middle" font-family="Nunito Sans, sans-serif" font-size="24" font-weight="800" fill="${FOREST}">YES!</text>
  `),
  'bubble-lol': wrapSticker(`
    <path d="M18 28C18 21 24 16 32 16H88C96 16 102 21 102 28V68C102 75 96 80 88 80H68L82 96L50 80H32C24 80 18 75 18 68Z" fill="${YELLOW}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <text x="60" y="56" text-anchor="middle" font-family="Nunito Sans, sans-serif" font-size="24" font-weight="800" fill="${INK}">LOL!</text>
  `),
  'bubble-love': wrapSticker(`
    <path d="M18 28C18 21 24 16 32 16H88C96 16 102 21 102 28V68C102 75 96 80 88 80H50L34 95V80H32C24 80 18 75 18 68Z" fill="${PINK}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M60 66C51 58 42 50 42 42C42 37 46 33 51 33C54.8 33 57.8 35 60 38.5C62.2 35 65.2 33 69 33C74 33 78 37 78 42C78 50 69 58 60 66Z" fill="${CORAL}" stroke="${INK}" stroke-width="3.2"/>
  `),
  'bubble-idea': wrapSticker(`
    <path d="M18 28C18 21 24 16 32 16H88C96 16 102 21 102 28V68C102 75 96 80 88 80H52L36 95V80H32C24 80 18 75 18 68Z" fill="${BLUE}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <text x="60" y="56" text-anchor="middle" font-family="Nunito Sans, sans-serif" font-size="22" font-weight="800" fill="${INK}">AHA!</text>
  `),
  'bubble-wow': wrapSticker(`
    <path d="M22 26L38 18L56 26L74 16L88 28L104 34L96 52L104 70L86 78L72 94L54 80L32 88L26 70L14 56L24 40Z" fill="${LAVENDER}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <text x="60" y="61" text-anchor="middle" font-family="Nunito Sans, sans-serif" font-size="21" font-weight="800" fill="${INK}">WOW!</text>
  `),
  'bubble-dots': wrapSticker(`
    <path d="M18 28C18 21 24 16 32 16H88C96 16 102 21 102 28V68C102 75 96 80 88 80H52L34 95V80H32C24 80 18 75 18 68Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <circle cx="42" cy="48" r="5" fill="${FOREST}"/>
    <circle cx="60" cy="48" r="5" fill="${GREEN}"/>
    <circle cx="78" cy="48" r="5" fill="${SAGE}"/>
  `),

  // 7. Plants & nature
  'nature-plant': wrapSticker(`
    <path d="M36 68H84L78 102H42Z" fill="${CORAL}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <rect x="32" y="62" width="56" height="10" rx="4" fill="${CORAL}" stroke="${INK}" stroke-width="3.6"/>
    <path d="M60 62V30" stroke="${FOREST}" stroke-width="4" stroke-linecap="round"/>
    <path d="M60 44C44 44 34 32 38 20C50 20 60 30 60 44Z" fill="${SAGE}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M60 38C76 38 86 26 82 14C70 14 60 24 60 38Z" fill="${MINT}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
  `),
  'nature-sprout': wrapSticker(`
    <path d="M60 98V48" stroke="${FOREST}" stroke-width="5" stroke-linecap="round"/>
    <path d="M60 56C40 56 26 40 30 24C48 24 60 38 60 56Z" fill="${SAGE}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M60 48C80 48 94 34 90 18C72 18 60 32 60 48Z" fill="${MINT}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M34 98H86" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  `),
  'nature-daisy': wrapSticker(`
    <circle cx="60" cy="28" r="13" fill="${CREAM}" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="88" cy="48" r="13" fill="${CREAM}" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="78" cy="82" r="13" fill="${CREAM}" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="42" cy="82" r="13" fill="${CREAM}" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="32" cy="48" r="13" fill="${CREAM}" stroke="${INK}" stroke-width="3.4"/>
    <circle cx="60" cy="58" r="16" fill="${GOLD}" stroke="${INK}" stroke-width="3.8"/>
  `),
  'nature-sun': wrapSticker(`
    <circle cx="60" cy="60" r="26" fill="${GOLD}" stroke="${INK}" stroke-width="3.8"/>
    <path d="M60 14V24M60 96V106M14 60H24M96 60H106M27 27L34 34M86 86L93 93M93 27L86 34M34 86L27 93" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="52" cy="57" r="2.8" fill="${INK}"/>
    <circle cx="68" cy="57" r="2.8" fill="${INK}"/>
    <path d="M54 65C57 69 63 69 66 65" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
  `),
  'nature-cloud': wrapSticker(`
    <path d="M32 82H88C98 82 104 75 104 66C104 58 98 52 90 51C88 37 76 28 62 28C49 28 38 36 35 48C24 49 16 57 16 67C16 76 23 82 32 82Z" fill="${BLUE}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <circle cx="48" cy="60" r="3" fill="${INK}"/>
    <circle cx="70" cy="60" r="3" fill="${INK}"/>
    <path d="M54 67C57 70 61 70 64 67" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
  `),
  'nature-shroom': wrapSticker(`
    <path d="M46 64H74V96C74 100 70 102 60 102C50 102 46 100 46 96Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.8"/>
    <path d="M20 66C20 38 38 22 60 22C82 22 100 38 100 66Z" fill="${CORAL}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <circle cx="44" cy="46" r="6" fill="${CREAM}"/>
    <circle cx="66" cy="38" r="5" fill="${CREAM}"/>
    <circle cx="78" cy="54" r="4.5" fill="${CREAM}"/>
  `),

  // 8. Fun doodles
  'doodle-bulb': wrapSticker(`
    <path d="M60 18C41 18 28 32 28 49C28 60 34 68 42 75V84H78V75C86 68 92 60 92 49C92 32 79 18 60 18Z" fill="${YELLOW}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <rect x="44" y="84" width="32" height="10" rx="4" fill="${MINT}" stroke="${INK}" stroke-width="3.4"/>
    <path d="M48 98H72" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M52 54L58 60L68 46" stroke="${GREEN}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  `),
  'doodle-bolt': wrapSticker(`
    <path d="M68 14L26 64H56L48 106L94 54H64Z" fill="${GOLD}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
  `),
  'doodle-music': wrapSticker(`
    <path d="M44 82V30L90 20V72" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44 44L90 34" stroke="${INK}" stroke-width="4"/>
    <circle cx="34" cy="84" r="12" fill="${LAVENDER}" stroke="${INK}" stroke-width="3.8"/>
    <circle cx="80" cy="74" r="12" fill="${MINT}" stroke="${INK}" stroke-width="3.8"/>
  `),
  'doodle-trophy': wrapSticker(`
    <path d="M36 24H84V48C84 64 73 74 60 74C47 74 36 64 36 48Z" fill="${GOLD}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M36 30H22C22 46 28 52 36 52M84 30H98C98 46 92 52 84 52" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M60 74V90M42 98H78L74 90H46Z" fill="${GREEN}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
  `),
  'doodle-check': wrapSticker(`
    <circle cx="60" cy="60" r="44" fill="${MINT}" stroke="${INK}" stroke-width="4"/>
    <path d="M36 62L52 78L86 42" stroke="${FOREST}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  `),
  'doodle-rocket': wrapSticker(`
    <path d="M60 16C76 30 82 52 78 76H42C38 52 44 30 60 16Z" fill="${CREAM}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M42 62L24 76L38 82M78 62L96 76L82 82" fill="${CORAL}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    <circle cx="60" cy="48" r="9" fill="${BLUE}" stroke="${INK}" stroke-width="3.4"/>
    <path d="M50 82L60 104L70 82" fill="${GOLD}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
  `),
};

const dataUriCache = new Map<string, string>();
const imageElementCache = new Map<string, HTMLImageElement>();

export function getStickerMetadata(stickerId: string): StickerMetadata | undefined {
  return STICKER_METADATA.find((s) => s.id === stickerId);
}

export function getStickerSvg(stickerId: string): string {
  return STICKER_SVG_MAP[stickerId] || STICKER_SVG_MAP['heart-warm'];
}

export function getStickerDataUri(stickerId: string): string {
  const cached = dataUriCache.get(stickerId);
  if (cached) return cached;
  const svg = getStickerSvg(stickerId);
  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  dataUriCache.set(stickerId, uri);
  return uri;
}

export function loadStickerImage(
  stickerId: string,
  onLoad: (img: HTMLImageElement) => void,
): HTMLImageElement | null {
  const existing = imageElementCache.get(stickerId);
  if (existing && existing.complete) {
    return existing;
  }
  const img = new window.Image();
  img.onload = () => {
    imageElementCache.set(stickerId, img);
    onLoad(img);
  };
  img.src = getStickerDataUri(stickerId);
  return null;
}
