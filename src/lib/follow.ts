// Pointer followers for the angel scene's compositions (src/lib/angel.ts, src/lib/angelTech.ts). Something in a
// composition eases towards the pointer (in stage pixels); after 2.5 s without the pointer moving it wanders on its
// own, along `wander(t)`. Only runs while that composition is showing and on screen (`wanted`).
import { reducedMotion } from "./onView";

export type Point = { x: number; y: number };
export function setupFollow(root: HTMLElement, id: string, wanted: () => boolean, home: Point, wander: (t: number) => Point, put: (p: Point) => void) {
    const comp = root.querySelector<HTMLElement>(`.ag-comp[data-comp="${id}"]`);
    const stage = comp?.querySelector<HTMLElement>(".ag-stage");
    if (!comp || !stage) return { sync() {} };

    const pos = { ...home };
    const target = { ...home };
    let lastMove = -Infinity;
    let frame = 0;
    let running = false;

    comp.addEventListener("pointermove", (e) => {
        const box = stage.getBoundingClientRect();
        const scale = box.width / 1920;
        target.x = (e.clientX - box.left) / scale;
        target.y = (e.clientY - box.top) / scale;
        lastMove = performance.now();
    });

    const tick = (now: number) => {
        if (!running) return;
        if (now - lastMove > 2500) Object.assign(target, wander(now / 1000));
        pos.x += (target.x - pos.x) * 0.09;
        pos.y += (target.y - pos.y) * 0.09;
        put(pos);
        frame = requestAnimationFrame(tick);
    };
    put(pos);

    return {
        sync() {
            const on = wanted() && !reducedMotion();
            if (on === running) return;
            running = on;
            cancelAnimationFrame(frame);
            if (on) frame = requestAnimationFrame(tick);
        },
    };
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

