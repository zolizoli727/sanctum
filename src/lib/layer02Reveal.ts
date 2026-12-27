// The scroll-in animation of Layer 02 (markup: src/comps/layers/Layer02.astro). When the page scrolls into view the scene
// is empty, and then builds up:
//   frame            the four lines draw themselves from the corners toward the middle of each side
//   flowers          pop up from below, the middle ones first
//   label            "Layer 02 \ Icarus" is typed out letter by letter
//   echoes + figure  come down from above one after another, highest first, so Icarus seems to be falling
//   sway             once everything has landed, the echoes and Icarus drift gently, each at its own pace
//   ambient          orbit dash, rider, ringtext and twinkles (src/lib/layer02Ambient.ts)
// It builds up once; while the page is completely off screen everything pauses, and carries on when it comes back.
// With reduced motion (or without JavaScript) none of this runs and the finished scene is simply shown.

import { gsap } from "gsap";
import { SHOW_BOXES } from "./layer02Layout";
import { setupAmbient } from "./layer02Ambient";
import { playOnce } from "./onView";

// How fast the build-up plays: 2 = in half the time written below. The sway and the ambient motion keep their own pace.
const SPEED = 2;

export function setupLayer02Reveal() {
    const page = document.getElementById("layer-02");
    if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Home keeps Icarus hidden until Designs opens it. Lay it out now, still invisible, so the first reveal
    // does not decode the artwork and measure the flowers on the same frame the scene appears.
    if (page.classList.contains("l02-place")) {
        page.classList.add("is-preparing");
        page.hidden = false;
        page.setAttribute("aria-hidden", "true");
    }

    const all = <T extends Element>(selector: string) => [...page.querySelectorAll<T>(selector)];
    const part = (name: string) => all<HTMLElement>(`[data-part="${name}"]`);

    const frameSegments = part("frame-seg");
    const details = part("detail");
    const texts = part("text");
    const grunge = part("grunge");
    const echoes = part("echo"); // top to bottom: the small one, then the middle one
    const splits = part("split");
    const figure = part("figure");
    const boxes = SHOW_BOXES ? part("box") : []; // shelved: only animated while SHOW_BOXES is true
    const windowBox = SHOW_BOXES ? part("window") : [];

    // the label is typed out: it remembers its full text and shows the first `n` letters
    const labelEl = page.querySelector<SVGTextElement>(".l02-label");
    const typers = labelEl
        ? [{ el: labelEl, full: labelEl.textContent ?? "", n: 0 }]
        : [];
    const showTyped = (t: (typeof typers)[number]) => {
        t.el.textContent = t.full.slice(0, Math.round(t.n));
    };
    const resetTyping = () =>
        typers.forEach((t) => {
            t.n = 0;
            showTyped(t);
        });

    // flowers: the ones nearest the middle of the page pop up first
    const flowerImgs = all<HTMLElement>('[data-part="flowers"] img');
    const pageMid = page.getBoundingClientRect().left + page.getBoundingClientRect().width / 2;
    const flowers = [...flowerImgs].sort((a, b) => {
        const dist = (el: HTMLElement) => Math.abs(el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2 - pageMid);
        return dist(a) - dist(b);
    });

    const ambient = setupAmbient(page);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } }).timeScale(SPEED);

    // ---- the scene builds up (times in seconds) ----
    // the frame draws itself from the corners: each half-edge grows from its corner toward the middle of its side
    tl.fromTo(
        frameSegments.filter((s) => s.dataset.axis === "x"),
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, ease: "power2.inOut" },
        0.1,
    ).fromTo(
        frameSegments.filter((s) => s.dataset.axis === "y"),
        { scaleY: 0 },
        { scaleY: 1, duration: 1.2, ease: "power2.inOut" },
        0.1,
    );

    tl.fromTo(details, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.inOut" }, 0.5)
        .fromTo(texts, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.inOut" }, 0.7)
        .fromTo(grunge, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.inOut" }, 0.15);

    // the shelved boxes fade and scale in one after another
    if (boxes.length > 0) {
        tl.fromTo(boxes, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.7, ease: "power2.out", stagger: 0.09 }, 0.9);
    }

    typers.forEach((t) => {
        tl.fromTo(t, { n: 0 }, { n: t.full.length, duration: t.full.length * 0.065, ease: "none", onUpdate: () => showTyped(t) }, 1.1);
    });

    flowers.forEach((img, i) => {
        tl.fromTo(img, { yPercent: 55, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.95, ease: "back.out(1.6)" }, 0.15 + i * 0.07);
    });

    // ---- Icarus falls in: each piece drops from above the page, the highest echo first ----
    const fall = { yPercent: -140, opacity: 0, filter: "blur(10px)" };
    const land = { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1.0, ease: "power3.out", clearProps: "filter" };
    tl.fromTo(echoes[0], fall, land, 0.95)
        .fromTo(echoes[1], fall, land, 1.35)
        .fromTo(figure, fall, land, 1.8);
    // the red and cyan copies land a hair later and slip into place sideways, like a glitch settling
    const splitOpacity = page.querySelector(".l02.is-sanctum") ? 0.28 : 0.5;
    splits.forEach((img) => {
        const shift = Number(img.dataset.shift ?? 1);
        tl.fromTo(
            img,
            { yPercent: -140, xPercent: shift * 2, opacity: 0 },
            { yPercent: 0, xPercent: 0, opacity: splitOpacity, duration: 1.0, ease: "power3.out" },
            1.9,
        );
    });

    // the shelved window over the figure's torso comes last
    if (windowBox.length > 0) tl.fromTo(windowBox, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.inOut" }, 2.5);

    // variants (hidden unless switched on): the giant word, the frame ticks and the job boxes fade in
    tl.fromTo(part("bigtype"), { opacity: 0 }, { opacity: 1, duration: 1.4, ease: "power1.inOut" }, 0.3)
        .fromTo(part("ticks"), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, 1.1)
        .fromTo(part("vbox"), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.inOut", stagger: 0.08 }, 2.5)
        .fromTo(part("vdraw"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.12 }, 0.4)
        .fromTo(part("vdeco"), { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.inOut", stagger: 0.04 }, 1.0)
        .fromTo(part("vlate"), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut", stagger: 0.08 }, 2.6);

    tl.progress(0); // the empty, not-yet-built starting state
    resetTyping(); // (rewinding does not run the typing tween's update, so the label is emptied by hand)
    ambient.hide();

    // ---- sway: once everything has landed, the echoes and Icarus drift gently, each at its own pace ----
    // Sideways swing + tilt (one tween) and a slow bob up and down (another). Distances are a share of the page width,
    // so the sway scales with the window. The figure and its red/cyan copies move together so the edges stay in step.
    const stage = page.querySelector<HTMLElement>(".l02-stage")!;
    const share = (percent: number) => (percent / 100) * stage.offsetWidth;
    // Each group starts swaying at the moment it lands (`start`, in seconds on the timeline), not when the whole
    // animation has ended, and the groups begin in different directions (`dir` sideways, `bobDir` up or down) and have
    // different periods, so they are never in step with each other.
    const swayGroups = [
        { els: [echoes[0]], start: 1.8, side: 0.5, bob: 0.32, tilt: 1.5, seconds: 3.8, dir: 1, bobDir: -1 },
        { els: [echoes[1]], start: 2.2, side: 0.42, bob: 0.28, tilt: 1.1, seconds: 4.3, dir: -1, bobDir: 1 },
        { els: [...figure, ...splits], start: 2.7, side: 0.32, bob: 0.36, tilt: 0.8, seconds: 4.9, dir: 1, bobDir: 1 },
    ];
    const sways: gsap.core.Tween[] = [];
    swayGroups.forEach(({ els, start, side, bob, tilt, seconds, dir, bobDir }) => {
        gsap.set(els, { transformOrigin: "50% 40%" });
        const group = [
            gsap.to(els, {
                keyframes: [
                    { x: () => dir * share(side), rotation: dir * tilt, duration: seconds / 4, ease: "sine.out" },
                    { x: () => -dir * share(side), rotation: -dir * tilt, duration: seconds / 2, ease: "sine.inOut" },
                    { x: 0, rotation: 0, duration: seconds / 4, ease: "sine.in" },
                ],
                repeat: -1,
                paused: true,
            }),
            gsap.to(els, { y: () => bobDir * share(bob), duration: seconds / 2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true }),
        ];
        sways.push(...group);
        tl.call(() => group.forEach((t) => t.play()), undefined, start); // begins as this group lands
    });

    // the ambient motion starts once the scene is mostly built
    tl.call(() => ambient.start(), undefined, 2.3);

    // ---- when to play and when to pause ----
    const images = all<HTMLImageElement>("img");
    const imagesReady = Promise.race([
        Promise.all(images.map((img) => img.decode().catch(() => undefined))),
        new Promise((resolve) => window.setTimeout(resolve, 3000)),
    ]);

    if (page.classList.contains("l02-place")) {
        for (const img of images) {
            img.loading = "eager";
            void img.decode().catch(() => undefined);
        }
        let started = false;
        let held: gsap.core.Animation[] = [];
        const start = () => {
            void imagesReady.then(() => {
                if (!document.body.classList.contains("is-icarus")) return;
                if (!started) {
                    started = true;
                    tl.play();
                } else tl.resume();
                held.forEach((animation) => animation.resume());
                held = [];
            });
        };
        document.addEventListener("icarus", () => {
            if (document.body.classList.contains("is-icarus")) {
                start();
                return;
            }
            tl.pause();
            const running = [...sways, ...ambient.running()].filter((animation) => !animation.paused());
            running.forEach((animation) => animation.pause());
            held.push(...running);
        });
    } else playOnce(page, tl, () => [...sways, ...ambient.running()], imagesReady);

    if (import.meta.env.DEV) (window as unknown as { __layer02: gsap.core.Timeline }).__layer02 = tl;
}
