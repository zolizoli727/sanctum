



export const STAGE = { w: 2560, h: 1440 };

export type Piece = { name: string; x: number; y: number; w: number; h: number };

const piece = (name: string, x: number, y: number, w: number, h: number): Piece => ({ name, x, y, w, h });

export const grungeBottom = piece("grunge-bottom", -476, 1204, 4520, 372);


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




const FIGURE_SCALE = 1.25;
const PIVOT = { x: 1279, y: 720 };
const DROP = 120; 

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
export const figureRb = big(piece("figure-rb", 998, 434, 570, 568)); 
export const figureGb = big(piece("figure-gb", 991, 436, 570, 568)); 
export const figure = big(piece("figure", 994, 436, 570, 568));


export const panelLines = [
    { x: 995, y: 436, h: 566 },
    { x: 1564, y: 436, h: 566 },
].map((l) => ({
    x: PIVOT.x + (l.x - PIVOT.x) * FIGURE_SCALE,
    y: PIVOT.y + (l.y - PIVOT.y) * FIGURE_SCALE + DROP,
    h: l.h * FIGURE_SCALE,
}));


export const frame = { x: 49, y: 49, w: 2463, h: 1344, line: 3 };


export const numeral = { text: "MXXVXX", x: 2253.8, y: 126, size: 77.6 };
export const label = { text: "Upload Your Mind :: Download My Soul", x: 68, y: 115, size: 66.2 }; 


export const gradient: [number, number, number, number][] = [
    [0, 228, 231, 233],
    [0.278, 220, 223, 227],
    [0.556, 210, 214, 219],
    [0.764, 196, 201, 207],
    [1, 176, 183, 191],
];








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





export const windowBox: Box = { x: 1028, y: 668, w: 318, h: 246, fill: "#a99be8", alpha: 0.5, stroke: 1, corners: true };



export type Rect = { x: number; y: number; w: number; h: number };
export const variantBoxes: Record<"invert" | "invert-tall" | "invert-band" | "invert-big" | "tint" | "dots" | "frame", Rect> = {
    invert: { x: 1110, y: 770, w: 230, h: 190 }, 
    "invert-tall": { x: 1195, y: 330, w: 150, h: 760 }, 
    "invert-band": { x: 49, y: 735, w: 2462, h: 120 }, 
    "invert-big": { x: 1290, y: 590, w: 430, h: 420 }, 
    tint: { x: 950, y: 640, w: 150, h: 200 }, 
    dots: { x: 1560, y: 880, w: 190, h: 230 }, 
    frame: { x: 820, y: 900, w: 240, h: 120 }, 
};


export const sliceBands = [
    { top: 0.41, bottom: 0.47, shift: 2.2 },
    { top: 0.7, bottom: 0.735, shift: -1.6 },
];


export const orbit = { cx: 1279, cy: 800, rx: 600, ry: 135, tilt: -14 };


export const sparkles = [
    { x: 330, y: 470, s: 240, tone: "dark", small: false }, 
    { x: 2080, y: 330, s: 70, tone: "dark", small: false },
    { x: 1760, y: 560, s: 28, tone: "dark", small: true },
    { x: 880, y: 250, s: 46, tone: "blue", small: true },
    { x: 1990, y: 1010, s: 36, tone: "dark", small: true },
];


export const signalLines = [
    { x1: 49, y1: 1100, x2: 2511, y2: 380, label: "201" },
    { x1: 300, y1: 49, x2: 1900, y2: 1393, label: "202" },
    { x1: 49, y1: 640, x2: 2511, y2: 900, label: "203" },
    { x1: 1500, y1: 49, x2: 700, y2: 1393, label: "204" },
    { x1: 2200, y1: 49, x2: 1050, y2: 1393, label: "205" },
];


export const bars: Rect[] = [
    { x: 1000, y: 690, w: 380, h: 24 },
    { x: 1180, y: 985, w: 470, h: 18 },
    { x: 1360, y: 520, w: 250, h: 16 },
];


export const orbit2 = { cx: 1262, cy: 420, rx: 340, ry: 70, tilt: 12 };


export const constellations = [
    { points: [[260, 520], [380, 430], [520, 470], [610, 360], [760, 300], [700, 200]], branch: [[520, 470], [560, 590]] },
    { points: [[1820, 250], [1960, 330], [2120, 300], [2240, 420], [2150, 540], [1990, 500], [1960, 330]], branch: [] },
];
