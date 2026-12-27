// The slow, endless motion of Layer 02 that runs once the scene has been built (started by layer02Reveal.ts, paused while it is off screen):
// the dashed orbit creeps, the rider sparkle goes round the ring, ringtext drifts, small sparkles twinkle.
// Everything it moves is already in the page (see Layer02.astro); this only animates it.

import { gsap } from "gsap";

export type Ambient = { start: () => void; hide: () => void; running: () => gsap.core.Animation[] };

export function setupAmbient(page: HTMLElement): Ambient {
    const all = <T extends Element>(selector: string) => [...page.querySelectorAll<T>(selector)];
    const orbitDash = all<SVGElement>(".l02-orbit-dash"); // variant "orbit"
    const twinkles = all<SVGElement>(".l02-sparkles .small"); // variant "sparkles"
    const rider = page.querySelector<SVGPathElement>(".l02-rider"); // variant "rider"
    const ringText = page.querySelector<SVGTextPathElement>(".l02-ringtext textPath"); // variant "ringtext"

    const animations: gsap.core.Animation[] = [];

    const hide = () => {};

    const start = () => {
        if (animations.length > 0) return; // already running

        // (variant "orbit") the dashed ring creeps around; (variant "sparkles") the small stars twinkle
        if (orbitDash.length > 0) animations.push(gsap.to(orbitDash, { strokeDashoffset: -220, duration: 14, ease: "none", repeat: -1 }));
        // (variant "rider") the sparkle goes round the ring; on the far (top) half it is smaller and fainter
        if (rider) {
            const n = (k: string) => Number(rider.dataset[k]);
            const lap = { t: Math.PI };
            animations.push(
                gsap.to(lap, {
                    t: Math.PI * 3,
                    duration: 18,
                    ease: "none",
                    repeat: -1,
                    onUpdate: () => {
                        const x = n("cx") + n("rx") * Math.cos(lap.t);
                        const y = n("cy") + n("ry") * Math.sin(lap.t);
                        const near = Math.sin(lap.t) > 0; // the bottom half of the ring is the near side
                        rider.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${near ? 1 : 0.65})`);
                        rider.style.opacity = near ? "1" : "0.35";
                    },
                }),
            );
        }
        // (variant "ringtext") the text creeps along the ring, slowly, back and forth
        if (ringText) animations.push(gsap.fromTo(ringText, { attr: { startOffset: 0 } }, { attr: { startOffset: -700 }, duration: 40, ease: "sine.inOut", yoyo: true, repeat: -1 }));
        twinkles.forEach((el, i) =>
            animations.push(
                gsap.to(el, { scale: 0.55, rotation: 45, transformOrigin: "50% 50%", duration: 1.6 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.7 }),
            ),
        );
    };

    return { start, hide, running: () => animations };
}
