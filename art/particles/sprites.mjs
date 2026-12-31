/**
 * Particle sprites, painted like the garden rather than like the tile symbols: natural outlines without ink, soft
 * light from the upper left, fine veins and a little grain.
 */
let shapes = 0;

const line = (d, color, width, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;

/**
 * A shaded shape. `colors` run from the lit to the shaded side; `inside` is clipped to the outline.
 * The thin rim has the darkest color, so the shape stays readable on felt without an outline.
 */
function paint(path, [light, middle, dark], inside = '', {grain = 0.25, rim = 0.7, opacity = 1} = {}) {
    const id = `s${shapes++}`;
    return `
    <defs>
        <linearGradient id="${id}g" x1="0.15" y1="0.05" x2="0.85" y2="0.95">
            <stop offset="0" stop-color="${light}"/><stop offset="0.5" stop-color="${middle}"/><stop offset="1" stop-color="${dark}"/>
        </linearGradient>
        <clipPath id="${id}c"><path d="${path}"/></clipPath>
        <filter id="${id}n" x="0" y="0" width="1" height="1">
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="${shapes}"/>
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -0.55"/>
        </filter>
    </defs>
    <g opacity="${opacity}">
        <path d="${path}" fill="url(#${id}g)"/>
        <g clip-path="url(#${id}c)">
            ${inside}
            <rect width="128" height="128" filter="url(#${id}n)" opacity="${grain}"/>
            ${line(path, dark, 5, rim)}
        </g>
    </g>`;
}

/** Fine lines fanning out from one point, for petals. */
function streaks(from, targets, color, opacity) {
    const [x, y] = from;
    return targets.map(([tx, ty]) => line(`M${x} ${y} Q${(x + tx * 2) / 3} ${(y + ty) / 2} ${tx} ${ty}`, color, 1.6, opacity)).join('');
}

/** Paired side strokes along a vertical stem, for feathers and carrot tops. */
function barbs(from, to, step, reach, drop, color, width, opacity) {
    let result = '';
    for (let y = from; y <= to; y += step) {
        const length = reach((y - from) / (to - from));
        result += line(`M64 ${y} Q${64 - length * 0.6} ${y - drop * 0.3} ${64 - length} ${y - drop}`, color, width, opacity);
        result += line(`M64 ${y + step / 2} Q${64 + length * 0.6} ${y + step / 2 - drop * 0.3} ${64 + length} ${y + step / 2 - drop}`, color, width, opacity);
    }
    return result;
}

const radial = (id, stops, attributes) =>
    `<radialGradient id="${id}" ${attributes}>${stops.map(([at, color, alpha = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</radialGradient>`;

/** A translucent drop: darker rim, light gathered at the lower right, one soft reflection. */
function drop(path, [light, middle, dark]) {
    const id = `s${shapes++}`;
    return `
    <defs>
        ${radial(id, [[0, light, 0.85], [0.55, middle, 0.88], [1, dark, 0.95]], 'cx="0.62" cy="0.7" r="0.62"')}
        ${radial(`${id}h`, [[0, '#ffffff', 0.95], [1, '#ffffff', 0]], '')}
    </defs>
    <path d="${path}" fill="url(#${id})"/>
    <ellipse cx="50" cy="66" rx="9" ry="16" transform="rotate(18 50 66)" fill="url(#${id}h)"/>
    <ellipse cx="78" cy="94" rx="13" ry="6" transform="rotate(-28 78 94)" fill="url(#${id}h)" opacity="0.45"/>`;
}

/** One heart-shaped clover leaflet, pointing up from the center. */
const leaflet = (angle) =>
    `<g transform="rotate(${angle} 64 68)">${paint(
        'M64 68 C50 58 36 44 40 26 C44 12 58 14 64 24 C70 14 84 12 88 26 C92 44 78 58 64 68 Z',
        ['#8fb45a', '#5f8f3c', '#3b6428'],
        line('M46 34 Q64 50 82 34', '#cfe0ae', 5, 0.55) + line('M64 66 L64 28', '#d5e4b6', 1.8, 0.6)
    )}</g>`;

const CRUMB_A = 'M26 60 C24 44 40 38 50 28 C66 22 78 34 92 38 C108 48 98 62 102 76 C92 96 74 90 60 102 C44 100 40 86 30 80 Z';
const CRUMB_B = 'M34 40 L58 24 L88 34 L104 58 L92 74 L96 92 L64 104 L46 92 L24 78 L32 60 Z';

/** Sprites in sheet order. `ParticleDefinitions.ts` refers to them by name. */
export const SPRITES = {
    'petal-sunflower': paint('M62 6 C84 24 94 56 84 90 C80 106 72 116 64 122 C54 114 44 104 42 88 C36 54 44 24 62 6 Z',
        ['#f6cf5c', '#e5a92c', '#b36f14'],
        streaks([64, 122], [[50, 30], [56, 20], [63, 12], [71, 22], [78, 36]], '#a8650f', 0.5) + line('M52 40 Q48 66 54 92', '#fff0b4', 5, 0.35)),
    'petal-daisy': paint('M56 10 C60 5 64 12 68 7 C82 14 86 48 80 78 C76 100 70 116 63 120 C56 114 50 98 47 76 C42 46 44 18 56 10 Z',
        ['#fdfaf0', '#ece6d6', '#b9b09c'],
        streaks([63, 120], [[53, 24], [60, 14], [68, 16], [75, 30]], '#a49a84', 0.45)),
    'petal-poppy': paint('M54 116 C30 102 8 72 14 44 C20 32 30 34 38 24 C48 14 60 22 70 16 C84 10 92 24 104 28 C120 40 116 72 98 94 C86 108 70 120 54 116 Z',
        ['#dd5a42', '#bf3324', '#7c1a17'],
        '<ellipse cx="60" cy="116" rx="26" ry="24" fill="#2c1216" opacity="0.75"/>' +
            streaks([58, 116], [[24, 46], [38, 32], [54, 26], [72, 22], [90, 32], [104, 50]], '#6d1513', 0.5) + line('M30 48 Q48 36 66 42 T98 40', '#f08a70', 4, 0.35)),
    'floret-lavender': paint('M54 120 C46 104 46 90 50 76 C38 74 28 62 32 48 C42 46 50 50 54 58 C48 42 52 24 64 14 C76 24 80 42 74 58 C80 50 88 46 97 48 C100 62 90 74 78 76 C82 92 82 106 74 120 Z',
        ['#b39ad0', '#8468ae', '#54407c'],
        streaks([64, 118], [[38, 54], [58, 26], [64, 18], [70, 26], [92, 54]], '#443266', 0.5) + '<ellipse cx="64" cy="66" rx="7" ry="9" fill="#3e2c60" opacity="0.6"/>'),
    'leaf': paint('M66 6 C76 18 88 26 92 42 C100 54 96 72 88 84 C82 96 74 102 67 106 L66 124 L62 124 L61 106 C50 102 42 92 38 82 C30 68 32 52 40 40 C46 26 58 20 66 6 Z',
        ['#94b356', '#628a35', '#3a5a22'],
        line('M65 12 Q63 60 64 122', '#cddb9c', 2.6, 0.8) +
            [30, 44, 58, 72, 86].map((y) => line(`M64 ${y + 12} Q76 ${y + 6} 90 ${y - 6} M64 ${y + 14} Q52 ${y + 8} 38 ${y - 3}`, '#c4d592', 1.6, 0.6)).join('')),
    'clover': line('M64 68 Q66 96 74 120', '#5c7f3a', 5) + leaflet(0) + leaflet(118) + leaflet(-118),
    'frond-carrot': line('M64 122 Q62 70 64 10', '#6d8f3e', 4) +
        [[106, 26], [88, 38], [70, 36], [52, 28], [34, 18], [20, 10]].map(([y, reach]) => [-1, 1].map((side) => {
            const tip = [64 + side * reach, y - reach * 0.7];
            const twigs = [0.35, 0.6, 0.85].map((at) => {
                const [x, z] = [64 + side * reach * at, y - reach * 0.7 * at];
                return line(`M${x} ${z} l${side * 3} ${-reach * 0.34} M${x} ${z} l${side * reach * 0.34} ${2}`, '#7fa548', 4.2);
            });
            return line(`M64 ${y} L${tip[0]} ${tip[1]}`, '#55792e', 3) + twigs.join('');
        }).join('')).join(''),
    'barb-feather': `<g transform="rotate(24 64 64)">${paint(
        'M64 4 C80 16 88 40 84 62 L78 66 L84 72 C82 88 74 98 66 102 L62 102 C52 98 44 86 44 70 L50 64 L43 58 C42 36 50 16 64 4 Z',
        ['#e6e0f0', '#bdb2d4', '#8478a6'],
        barbs(18, 104, 5, () => 30, 14, '#6f6392', 1.3, 0.5), {grain: 0.12}
    )}${line('M64 10 Q65 70 63 124', '#f4efe2', 3)}</g>`,
    'drop-rain': drop('M66 10 C72 34 96 56 96 82 C96 102 82 116 64 116 C46 116 32 102 32 82 C32 58 58 36 66 10 Z', ['#d3e9f0', '#7fb2cb', '#3c6f8e']),
    'drop-berry': drop('M60 20 C80 16 100 36 100 62 C102 88 84 108 62 108 C40 108 26 90 28 66 C28 42 42 24 60 20 Z', ['#a7689f', '#6b3069', '#35143c']),
    'drop-strawberry': drop('M66 10 C72 34 96 56 96 82 C96 102 82 116 64 116 C46 116 32 102 32 82 C32 58 58 36 66 10 Z', ['#ee8a76', '#c23a35', '#74151c']),
    'seed-strawberry': paint('M64 26 C80 40 86 72 64 100 C42 72 48 40 64 26 Z', ['#f0dca0', '#d3b163', '#8d6a2c'], line('M60 42 Q56 62 60 82', '#fff6d2', 4, 0.5)),
    'spore-mushroom': `<defs>${radial('spore', [[0, '#fbf3df', 0.95], [0.45, '#ead9b8', 0.8], [0.75, '#d2ba92', 0.3], [1, '#c4a97e', 0]], '')}</defs><circle cx="64" cy="64" r="58" fill="url(#spore)"/>`,
    'crumb-mushroom': paint(CRUMB_A, ['#c9694c', '#a13f2c', '#642118'],
        '<path d="M24 82 Q60 74 104 82 L104 110 L24 110 Z" fill="#ead9bd" opacity="0.9"/><ellipse cx="62" cy="50" rx="11" ry="7" fill="#efe0c4" opacity="0.85"/>', {grain: 0.4}),
    'crumb-acorn': paint(CRUMB_B, ['#a98357', '#7a5733', '#46301c'],
        [36, 52, 68, 84].map((y) => line(`M22 ${y} q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0`, '#3d2816', 2.6, 0.55)).join(''), {grain: 0.5}),
    'shell-acorn': paint('M30 38 C50 26 80 24 98 34 C106 58 94 86 66 104 C42 92 26 66 30 38 Z', ['#cf9c5a', '#a06a30', '#5f3a18'],
        streaks([66, 104], [[40, 38], [54, 32], [70, 30], [86, 34]], '#5a3716', 0.45) + line('M44 46 Q42 64 54 82', '#f3d29c', 6, 0.35)),
    'scale-pine-cone': paint('M62 12 C76 22 96 48 102 74 C100 94 84 102 64 104 C42 102 28 92 26 74 C32 46 48 22 62 12 Z', ['#a88461', '#765238', '#3f2a1c'],
        '<path d="M22 78 Q64 58 106 78 L106 108 L22 108 Z" fill="#c2a07a" opacity="0.45"/>' + line('M30 78 Q64 60 100 78', '#36221a', 3, 0.6) +
            streaks([62, 14], [[40, 70], [54, 64], [72, 64], [88, 70]], '#3c281b', 0.5), {grain: 0.5}),
    'crumb-pumpkin': paint(CRUMB_A, ['#eba257', '#cc7429', '#874313'],
        line('M34 72 Q58 58 96 66 M42 88 Q64 72 96 80 M40 52 Q62 40 90 48', '#f6c98a', 3, 0.5), {grain: 0.4}),
    'seed-pumpkin': paint('M64 10 C84 32 94 66 86 92 C80 110 48 110 42 92 C34 66 44 32 64 10 Z', ['#f3ead0', '#dccba2', '#a48e60'],
        line('M64 24 C78 44 84 68 78 88 C72 98 56 98 50 88 C44 68 50 44 64 24', '#a8946a', 2.4, 0.6)),
    'glint': `<defs>${radial('glint', [[0, '#fffbe6', 1], [0.18, '#ffeeb0', 0.85], [0.5, '#f6cd6a', 0.25], [1, '#eab54a', 0]], '')}</defs>
        <circle cx="64" cy="64" r="60" fill="url(#glint)"/><path d="M64 14 Q67 61 114 64 Q67 67 64 114 Q61 67 14 64 Q61 61 64 14 Z" fill="#fff6d0" opacity="0.8"/>`,
    // Felt dust: a soft disc with uneven smoke. It must fade out before the edge of the cell.
    'dust': `<defs>${radial('dust', [[0, '#e8e4d1', 0.95], [0.4, '#e3dfca', 0.75], [0.75, '#dcd8c1', 0.25], [1, '#d6d3ba', 0]], '')}
        <filter id="smoke" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="4"/>
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0.35" result="n"/><feComposite in="SourceGraphic" in2="n" operator="in"/></filter></defs>
        <circle cx="64" cy="64" r="62" fill="url(#dust)" filter="url(#smoke)"/>`,
};
