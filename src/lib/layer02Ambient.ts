



import { gsap } from "gsap";

export type Ambient = { start: () => void; hide: () => void; running: () => gsap.core.Animation[] };

export function setupAmbient(page: HTMLElement): Ambient {
    const all = <T extends Element>(selector: string) => [...page.querySelectorAll<T>(selector)];
    const orbitDash = all<SVGElement>(".l02-orbit-dash"); 
    const twinkles = all<SVGElement>(".l02-sparkles .small"); 
    const rider = page.querySelector<SVGPathElement>(".l02-rider"); 

    const animations: gsap.core.Animation[] = [];

    const hide = () => {};

    const start = () => {
        if (animations.length > 0) return; 

        
        if (orbitDash.length > 0) animations.push(gsap.to(orbitDash, { strokeDashoffset: -220, duration: 14, ease: "none", repeat: -1 }));
        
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
                        const near = Math.sin(lap.t) > 0; 
                        rider.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${near ? 1 : 0.65})`);
                        rider.style.opacity = near ? "1" : "0.35";
                    },
                }),
            );
        }
        twinkles.forEach((el, i) =>
            animations.push(
                gsap.to(el, { scale: 0.55, rotation: 45, transformOrigin: "50% 50%", duration: 1.6 + i * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.7 }),
            ),
        );
    };

    return { start, hide, running: () => animations };
}
