// Shared geometry for the angel compositions (src/comps/layers/angel/*.astro).
// Every composition is drawn on a 1920x1080 stage in plain pixels, like a Photoshop canvas; angel.css scales the whole
// stage to fit the window. These helpers turn "put the angel's head here, this big" into CSS.

// The angel layer from angel.psd ('angel left'), in its own pixels. The HD files are the same picture at 2x.
export const UNIT = { w: 892, h: 1116 };

// Landmarks on that layer, in the same pixels, for placing the angel by a feature instead of by its corner.
export const ANCHORS = {
    head: [430, 250], // centre of the head (hair included)
    face: [440, 300], // centre of the face
    eyes: [444, 258], // between the eyes
    chin: [450, 400],
    chest: [450, 700],
    wing: [700, 330], // the feathers of the right wing
    eye: [510, 255], // the right eye (on the viewer's right)
} as const;
export type Anchor = keyof typeof ANCHORS;

/** Style for an <AngelUnit>: `w` px wide, with its `anchor` landing on stage point (x, y). */
export function unitAt(x: number, y: number, w: number, anchor: Anchor = "head") {
    const [ax, ay] = ANCHORS[anchor];
    const s = w / UNIT.w;
    return `left:${(x - ax * s).toFixed(1)}px;top:${(y - ay * s).toFixed(1)}px;width:${w}px;`;
}

/** The three layers of a unit placed like unitAt (photo, Difference box, glitched face) as boxes in stage pixels,
 *  for compositions that rebuild the unit out of other things (background layers, SVG images). */
export function unitLayers(x: number, y: number, w: number, anchor: Anchor = "head") {
    const s = w / UNIT.w;
    const [ax, ay] = ANCHORS[anchor];
    const left = x - ax * s;
    const top = y - ay * s;
    const box = (bx: number, by: number, bw: number, bh: number) => ({ x: left + bx * s, y: top + by * s, w: bw * s, h: bh * s });
    return { photo: box(0, 0, UNIT.w, UNIT.h), box: box(219, 234, 462, 222), face: box(325, 114, 250, 322) };
}

/** Style for something drawn around a unit placed like unitAt: a box k units wide and k units tall, centred on the
 *  unit (rays.jpg is drawn on such a 3x frame, so its light lines up with the head). */
export function unitFrame(x: number, y: number, w: number, anchor: Anchor = "head", k = 3) {
    const s = w / UNIT.w;
    const [ax, ay] = ANCHORS[anchor];
    const pad = (k - 1) / 2;
    const left = x - ax * s - pad * UNIT.w * s;
    const top = y - ay * s - pad * UNIT.h * s;
    return `left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${(k * UNIT.w * s).toFixed(1)}px;height:${(k * UNIT.h * s).toFixed(1)}px;`;
}

/** Where a landmark ends up for a unit placed with unitAt (to aim lines, circles, lenses at it). */
export function landmark(x: number, y: number, w: number, anchor: Anchor, target: Anchor) {
    const s = w / UNIT.w;
    const [ax, ay] = ANCHORS[anchor];
    const [tx, ty] = ANCHORS[target];
    return [x + (tx - ax) * s, y + (ty - ay) * s] as const;
}

/** Absolute box in stage pixels. */
export const rect = (x: number, y: number, w: number, h?: number) =>
    `left:${x}px;top:${y}px;width:${w}px;${h === undefined ? "" : `height:${h}px;`}`;

/** A small seeded random generator, so generated art (plexus lines, shards) is the same on every build. */
export function seeded(seed: number) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Path of a concave four-point sparkle centred on (cx, cy). `k` is how pinched the waist is (0 = a plus sign). */
export function sparkle(cx: number, cy: number, r: number, k = 0.14) {
    const q = r * k;
    return (
        `M${cx},${cy - r}Q${cx + q},${cy - q} ${cx + r},${cy}Q${cx + q},${cy + q} ${cx},${cy + r}` +
        `Q${cx - q},${cy + q} ${cx - r},${cy}Q${cx - q},${cy - q} ${cx},${cy - r}Z`
    );
}

/** An arc of an ellipse (for orbits that pass in front of / behind something): from angle a0 to a1, in degrees. */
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
