




export const UNIT = { w: 892, h: 1116 };


export const ANCHORS = {
    head: [430, 250], 
    face: [440, 300], 
    eyes: [444, 258], 
    chin: [450, 400],
    chest: [450, 700],
    wing: [700, 330], 
    eye: [510, 255], 
} as const;
export type Anchor = keyof typeof ANCHORS;


export function unitAt(x: number, y: number, w: number, anchor: Anchor = "head") {
    const [ax, ay] = ANCHORS[anchor];
    const s = w / UNIT.w;
    return `left:${(x - ax * s).toFixed(1)}px;top:${(y - ay * s).toFixed(1)}px;width:${w}px;`;
}


export function unitLayers(x: number, y: number, w: number, anchor: Anchor = "head") {
    const s = w / UNIT.w;
    const [ax, ay] = ANCHORS[anchor];
    const left = x - ax * s;
    const top = y - ay * s;
    const box = (bx: number, by: number, bw: number, bh: number) => ({ x: left + bx * s, y: top + by * s, w: bw * s, h: bh * s });
    return { photo: box(0, 0, UNIT.w, UNIT.h), box: box(219, 234, 462, 222), face: box(325, 114, 250, 322) };
}


export function unitFrame(x: number, y: number, w: number, anchor: Anchor = "head", k = 3) {
    const s = w / UNIT.w;
    const [ax, ay] = ANCHORS[anchor];
    const pad = (k - 1) / 2;
    const left = x - ax * s - pad * UNIT.w * s;
    const top = y - ay * s - pad * UNIT.h * s;
    return `left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${(k * UNIT.w * s).toFixed(1)}px;height:${(k * UNIT.h * s).toFixed(1)}px;`;
}


export function landmark(x: number, y: number, w: number, anchor: Anchor, target: Anchor) {
    const s = w / UNIT.w;
    const [ax, ay] = ANCHORS[anchor];
    const [tx, ty] = ANCHORS[target];
    return [x + (tx - ax) * s, y + (ty - ay) * s] as const;
}


export const rect = (x: number, y: number, w: number, h?: number) =>
    `left:${x}px;top:${y}px;width:${w}px;${h === undefined ? "" : `height:${h}px;`}`;


export function seeded(seed: number) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
}


export function sparkle(cx: number, cy: number, r: number, k = 0.14) {
    const q = r * k;
    return (
        `M${cx},${cy - r}Q${cx + q},${cy - q} ${cx + r},${cy}Q${cx + q},${cy + q} ${cx},${cy + r}` +
        `Q${cx - q},${cy + q} ${cx - r},${cy}Q${cx - q},${cy - q} ${cx},${cy - r}Z`
    );
}


export function ellipseArc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, rot = 0) {
    const pt = (a: number) => {
        const t = (a * Math.PI) / 180;
        const r = (rot * Math.PI) / 180;
        const x = rx * Math.cos(t);
        const y = ry * Math.sin(t);
        return [cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)].map((v) => v.toFixed(1));
    };
    const [x0, y0] = pt(a0);
    const [x1, y1] = pt(a1);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    const sweep = a1 > a0 ? 1 : 0;
    return `M${x0},${y0}A${rx},${ry} ${rot} ${large} ${sweep} ${x1},${y1}`;
}
