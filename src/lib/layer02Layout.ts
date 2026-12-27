// Where every piece of Layer 02 sits, in the pixels of the original 2560x1440 Photoshop canvas ("icarus wip.psd").
// Layer02.astro turns these into percentages of the stage, so the whole composition scales together.
// Pieces are listed bottom to top (the same order as the layers in the PSD).

export const STAGE = { w: 2560, h: 1440 };

export type Piece = { name: string; x: number; y: number; w: number; h: number };

const piece = (name: string, x: number, y: number, w: number, h: number): Piece => ({ name, x, y, w, h });

export const grungeBottom = piece("grunge-bottom", -476, 1204, 4520, 372);

// the flowers share one drop shadow (opacity 40%, distance 15, angle 115, size 25 in the PSD)
export const flowers: Piece[] = [
    piece("flower-behind-copy", -59, 779, 1050, 650),
    piece("flower-behind", 1561, 779, 1051, 650),
    piece("flower-middle", 906, 1194, 788, 567),
    piece("flower-3", 1924, 1134, 328, 683),
    piece("flower-1", 2018, 820, 829, 1145),
    piece("flower-2", 1459, 1137, 600, 456),
    piece("flower-3-copy", 304, 1134, 328, 683),
    piece("flower-1-copy", -291, 820, 828, 1145),
    piece("flower-2-copy", 497, 1137, 600, 456),
];

// the figure group: dotted panel, the two blue echoes, then the figure with its red/cyan colour-split copies behind it.
// The numbers are the PSD's; FIGURE_SCALE enlarges the whole group about the figure's centre, so the dotted panel stays
// centred on Icarus and the echoes keep their place relative to him (the top of the smallest echo then runs behind the frame).
const FIGURE_SCALE = 1.25;
const PIVOT = { x: 1279, y: 720 };
const DROP = 120; // the whole group sits this many canvas pixels lower than in the PSD (still clear of the flower bed)
// `extra` shrinks or grows one piece about its own centre on top of the group's scale
const big = (p: Piece, extra = 1): Piece => {
    const w = p.w * FIGURE_SCALE * extra;
    const h = p.h * FIGURE_SCALE * extra;
    const cx = PIVOT.x + (p.x + p.w / 2 - PIVOT.x) * FIGURE_SCALE;
    const cy = PIVOT.y + (p.y + p.h / 2 - PIVOT.y) * FIGURE_SCALE + DROP;
    return piece(p.name, cx - w / 2, cy - h / 2, w, h);
};

export const dots = big(piece("dots", 994, 436, 572, 568));
export const cornerDots = big(piece("corner-dots", 992, 434, 576, 572));
export const echoSmall = big(piece("echo-small", 1035, 50, 425, 389), 0.85);
export const echoMiddle = big(piece("echo-middle", 1026, 213, 481, 484));
export const figureRb = big(piece("figure-rb", 998, 434, 570, 568)); // shown at 50%
export const figureGb = big(piece("figure-gb", 991, 436, 570, 568)); // shown at 50%
export const figure = big(piece("figure", 994, 436, 570, 568));

// thin vertical lines left and right of the dotted panel (1px wide, 566px tall in the PSD)
export const panelLines = [
    { x: 995, y: 436, h: 566 },
    { x: 1564, y: 436, h: 566 },
].map((l) => ({
    x: PIVOT.x + (l.x - PIVOT.x) * FIGURE_SCALE,
    y: PIVOT.y + (l.y - PIVOT.y) * FIGURE_SCALE + DROP,
    h: l.h * FIGURE_SCALE,
}));

// the black frame around the artwork (3px line); its bottom edge hides behind the flowers
export const frame = { x: 49, y: 49, w: 2463, h: 1344, line: 3 };

// text, set as SVG <text> in canvas pixels: x is the start of the text, y is its baseline
export const numeral = { text: "MXXVXX", x: 2253.8, y: 126, size: 77.6 };
export const label = { text: "Upload Your Mind :: Download My Soul", x: 68, y: 115, size: 66.2 }; // the scene title

// the background is a gradient sampled from the export: [position 0-1, r, g, b]
export const gradient: [number, number, number, number][] = [
    [0, 228, 231, 233],
    [0.278, 220, 223, 227],
    [0.556, 210, 214, 219],
    [0.764, 196, 201, 207],
    [1, 176, 183, 191],
];

// ---- the boxes (SHELVED: switched off for now, set SHOW_BOXES to true to bring them back) ----
// The translucent rectangles from the hidden "boxes" group of the PSD: the same positions, sizes, opacities and outline
// widths, recoloured into a cold lavender / periwinkle family (the PSD had pink, purple, light blue and mint).
// `stroke` is the outline width in canvas pixels (0 = none), `dots` fills the box with a halftone of small dots (light = white, dark = black at low opacity),
// `corners` adds the small black dots on its corners, `patch` is a pale dotted strip inside (dx = offset from the left).
// Listed back to front.
// Flip this to true to show the boxes and the window again (Layer02.astro and layer02Reveal.ts both honour it).
export const SHOW_BOXES = false;

export type Box = {
    x: number;
    y: number;
    w: number;
    h: number;
    fill: string;
    alpha: number;
    stroke: number;
    dots?: "light" | "dark";
    corners?: boolean;
    patch?: { dx: number; w: number };
};

export const boxes: Box[] = [
    { x: 613, y: 802, w: 435, h: 125, fill: "#c2b3e9", alpha: 0.3, stroke: 1, corners: true, patch: { dx: 305, w: 128 } },
    { x: 1223, y: 1027, w: 112, h: 154, fill: "#7b66d9", alpha: 0.68, stroke: 0 },
    { x: 1315, y: 962, w: 126, h: 187, fill: "#e3d9f8", alpha: 0.8, stroke: 2, dots: "dark", corners: true },
    { x: 497, y: 700, w: 380, h: 36, fill: "#d8d9ff", alpha: 1, stroke: 0 },
    { x: 1686, y: 736, w: 402, h: 41, fill: "#dde5ff", alpha: 0.55, stroke: 0 },
    { x: 1530, y: 445, w: 211, h: 263, fill: "#a893e4", alpha: 0.6, stroke: 1, corners: true },
    { x: 843, y: 540, w: 177, h: 108, fill: "#cbbdf3", alpha: 0.5, stroke: 1, dots: "light" },
    { x: 725, y: 614, w: 86, h: 208, fill: "#9a86e6", alpha: 0.6, stroke: 2, corners: true },
    { x: 1725, y: 804, w: 171, h: 168, fill: "#b6c6f3", alpha: 0.5, stroke: 2, corners: true },
    { x: 1580, y: 874, w: 225, h: 65, fill: "#8fa3ee", alpha: 0.5, stroke: 1, corners: true, patch: { dx: 147, w: 76 } },
];


// ---- the "window" ----
// One large lavender box laid OVER Icarus's torso with a multiply blend, so the engraving shows through, tinted (the way
// the red boxes crop and tint the image in the poster this design was inspired by). It sits above the figure.
export const windowBox: Box = { x: 1028, y: 668, w: 318, h: 246, fill: "#a99be8", alpha: 0.5, stroke: 1, corners: true };

// ---- VARIANTS (experimental, all off unless switched on: see src/lib/layer02Variants.ts) ----
// Boxes that each do one job to the image, placed around the (scaled, lowered) figure. Canvas pixels.
export type Rect = { x: number; y: number; w: number; h: number };
export const variantBoxes: Record<"invert" | "invert-tall" | "invert-band" | "invert-big" | "tint" | "dots" | "frame", Rect> = {
    invert: { x: 1110, y: 770, w: 230, h: 190 }, // flips the engraving of the back to light-on-dark
    "invert-tall": { x: 1195, y: 330, w: 150, h: 760 }, // a tall narrow strip through the echoes and the torso
    "invert-band": { x: 49, y: 735, w: 2462, h: 120 }, // a band across the whole frame at the torso
    "invert-big": { x: 1290, y: 590, w: 430, h: 420 }, // the head and the arm, sticking out of the dotted panel
    tint: { x: 950, y: 640, w: 150, h: 200 }, // multiplies echo blue over the hip
    dots: { x: 1560, y: 880, w: 190, h: 230 }, // a halftone patch, offset from the dotted panel
    frame: { x: 820, y: 900, w: 240, h: 120 }, // an empty node-cornered frame
};
// Horizontal strips of the figure that are cut out and shown shifted sideways (top/bottom as a share of the figure's
// height, shift as a share of its width).
export const sliceBands = [
    { top: 0.41, bottom: 0.47, shift: 2.2 },
    { top: 0.7, bottom: 0.735, shift: -1.6 },
];

// a pale ring around the figure, tilted; the back half is drawn behind Icarus and the front half over him
export const orbit = { cx: 1279, cy: 800, rx: 600, ry: 135, tilt: -14 };

// concave 4-point sparkles (centre and half-size in canvas pixels); "small" ones twinkle
export const sparkles = [
    { x: 330, y: 470, s: 240, tone: "dark", small: false }, // big, cut by the frame's left line
    { x: 2080, y: 330, s: 70, tone: "dark", small: false },
    { x: 1760, y: 560, s: 28, tone: "dark", small: true },
    { x: 880, y: 250, s: 46, tone: "blue", small: true },
    { x: 1990, y: 1010, s: 36, tone: "dark", small: true },
];

// long hairlines across the frame (the "If." poster), with a tiny number along each
export const signalLines = [
    { x1: 49, y1: 1100, x2: 2511, y2: 380, label: "201" },
    { x1: 300, y1: 49, x2: 1900, y2: 1393, label: "202" },
    { x1: 49, y1: 640, x2: 2511, y2: 900, label: "203" },
    { x1: 1500, y1: 49, x2: 700, y2: 1393, label: "204" },
    { x1: 2200, y1: 49, x2: 1050, y2: 1393, label: "205" },
];

// semi-transparent white strips laid over the figure (the light bars of the red poster)
export const bars: Rect[] = [
    { x: 1000, y: 690, w: 380, h: 24 },
    { x: 1180, y: 985, w: 470, h: 18 },
    { x: 1360, y: 520, w: 250, h: 16 },
];

// a second, smaller dashed ring around the echoes
export const orbit2 = { cx: 1262, cy: 420, rx: 340, ry: 70, tilt: 12 };

// two hairline constellations in the empty sky (points joined in order; `branch` is an extra spur)
export const constellations = [
    { points: [[260, 520], [380, 430], [520, 470], [610, 360], [760, 300], [700, 200]], branch: [[520, 470], [560, 590]] },
    { points: [[1820, 250], [1960, 330], [2120, 300], [2240, 420], [2150, 540], [1990, 500], [1960, 330]], branch: [] },
];
