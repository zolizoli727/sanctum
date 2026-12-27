// The angel scene: which composition shows, the headline font, the accent and the on/off switches (one of them,
// "grid", shows every composition at once), plus the bits of the compositions that need code (text fitted to a width;
// things that follow the pointer in Lens, Reeded and Mirror). State lives as attributes on .ag (styles in angel.css).
// The live home page (src/comps/layers/Angel.astro) is Contrast only: no lab switcher, and ?a= is ignored so a leftover
// lab URL cannot change the first page. The archived lab on /designs (AngelLab.astro, data-lab) reads ?a=word,word
// (or, without one, DEFAULT_LOOK in angelComps.ts). Layer 02 uses ?v= for its own switches; both can be on /designs.

import { ACCENTS, COMPS, CT_BOT, CT_TOP, CT_TXT, DEFAULT_LOOK, LOWER, SETS, TYPES, FLAGS, lineSize, parseLook, type CompId, type Look } from "./angelComps";
import { setupExploded, setupPass, setupResolve, setupScan, setupSpecimen } from "./angelTech";
import { clamp, setupFollow } from "./follow";
import { onView } from "./onView";

const COMP_IDS = COMPS.map((c) => c.id) as string[];
const TYPE_IDS = TYPES.map(([id]) => id) as string[];
const LOWER_IDS = LOWER.map(([id]) => id) as string[];
const TXT_IDS = CT_TXT.map(([id]) => id) as string[];
const CT = { top: CT_TOP.map(([id]) => id) as string[], bot: CT_BOT.map(([id]) => id) as string[], txtUp: TXT_IDS, txtDown: TXT_IDS };

export function setupAngel() {
    const page = document.getElementById("angel");
    const root = page?.querySelector<HTMLElement>(".ag");
    if (!page || !root) return;
    const comps = [...root.querySelectorAll<HTMLElement>(".ag-comp")];
    const available = COMP_IDS.filter((id) => comps.some((c) => c.dataset.comp === id));
    const lab = root.dataset.lab === "true";

    const state = parseLook(lab ? new URLSearchParams(location.search).get("a") || DEFAULT_LOOK : DEFAULT_LOOK);

    const active = () => comps.find((c) => c.dataset.comp === state.comp)!;

    // ---- text fitted to its box: [data-fit] gets the font size at which its one child is exactly as wide as it.
    // Measured in layout pixels (offsetWidth ignores the stage's scale), so it only changes with the font. ----
    const fit = (scope: HTMLElement) => {
        for (const el of scope.querySelectorAll<HTMLElement>("[data-fit]")) {
            const inner = el.firstElementChild as HTMLElement | null;
            if (!inner) continue;
            el.style.fontSize = "100px";
            const natural = inner.offsetWidth;
            if (natural > 0) el.style.fontSize = `${((100 * el.clientWidth) / natural).toFixed(2)}px`;
        }
        // SVG lines keep their width when the headline font changes: they are stretched to data-keep
        for (const text of scope.querySelectorAll<SVGTextElement>("text[data-keep]")) {
            if (state.type === "native") {
                text.removeAttribute("textLength");
                text.removeAttribute("lengthAdjust");
            } else {
                text.setAttribute("textLength", text.dataset.keep!);
                text.setAttribute("lengthAdjust", "spacingAndGlyphs");
            }
        }
        for (const g of scope.querySelectorAll<HTMLElement>("[data-lockup]")) fitLockup(g);
        for (const c of scope.matches(".ag-comp") ? [scope] : scope.querySelectorAll<HTMLElement>(".ag-comp")) setView(c);
        for (const el of scope.querySelectorAll<HTMLElement>("[data-line]")) fitLine(el);
        for (const el of scope.querySelectorAll<HTMLElement>("[data-centre], [data-corner]")) centreLine(el);
    };
    const shown = () => (state.flags.has("grid") ? root : active());
    const refit = () =>
        requestAnimationFrame(() => {
            fit(shown());
            panel?.sizes();
        });
    document.fonts.addEventListener("loadingdone", () => {
        inks.clear(); // measured while a fallback font stood in (document.fonts.check can't tell: it says yes too early)
        refit();
    });
    document.fonts.ready.then(refit);
    // ...and again whenever a fitted box changes width: when its composition is shown (it was 0 wide while hidden)
    // or when a stylesheet arrives late (Vite injects them in dev). Only the width matters, so fitting (which changes
    // the height) can't loop.
    const widths = new WeakMap<Element, number>();
    const resized = new ResizeObserver((entries) => {
        if (entries.some((e) => e.contentRect.width > 0 && e.contentRect.width !== widths.get(e.target))) refit();
        for (const e of entries) widths.set(e.target, e.contentRect.width);
    });
    for (const el of root.querySelectorAll("[data-fit]")) resized.observe(el);
    // the window's edges in stage pixels (setView) change with its shape
    addEventListener("resize", refit);

    // ---- applying the state ----
    const apply = () => {
        root.dataset.comp = state.comp;
        root.dataset.type = state.type;
        root.dataset.accent = state.accent;
        // Contrast's "Download My Soul" font (contrast.css)
        document.documentElement.dataset.lower = state.lower;
        root.dataset.flags = [...state.flags].join(" ");
        // Contrast's decor: the groups of the chosen top and bottom show ([data-v], the ids a group belongs to); the lines' treatments are CSS switches
        Object.assign(root.dataset, { ctTop: state.top, ctBot: state.bot, ctUp: state.txtUp, ctDown: state.txtDown });
        root.dataset.ctCase = state.words ? "words" : "caps";
        // (the overview shrinks the compositions, so there the lines stay fitted)
        for (const [sel, px] of [[".ct-up", state.up], [".ct-down, .ct-ghost", state.down]] as const)
            for (const el of root.querySelectorAll<HTMLElement>(sel)) {
                if (px && !state.flags.has("grid")) el.dataset.px = String(px);
                else delete el.dataset.px;
            }
        for (const v of root.querySelectorAll<HTMLElement>(".ct-v[data-v]")) v.hidden = !v.dataset.v!.split(" ").some((id) => id === state.top || id === state.bot);
        const grid = state.flags.has("grid");
        for (const c of comps) c.hidden = !grid && c.dataset.comp !== state.comp;
        root.dataset.ground = active().dataset.ground ?? "dark";
        // the strip below the scene (.page-seam in pages.css) starts from this composition's ground
        document.documentElement.style.setProperty("--seam-from", getComputedStyle(active()).getPropertyValue("--bg").trim() || "#000");
        fit(shown());
        refit();
        syncFollowers();
        drawn.forEach((d) => d.redraw());

        const words = [
            state.comp,
            state.type === "native" ? "" : state.type,
            state.accent === "native" ? "" : state.accent,
            state.lower === LOWER_IDS[0] ? "" : state.lower,
            state.top === CT.top[0] ? "" : state.top,
            state.bot === CT.bot[0] ? "" : state.bot,
            // (both lines the same: one word)
            ...(state.txtUp === state.txtDown
                ? [state.txtUp === TXT_IDS[0] ? "" : state.txtUp]
                : [state.txtUp === TXT_IDS[0] ? "" : state.txtUp.replace("txt", "up"), state.txtDown === TXT_IDS[0] ? "" : state.txtDown.replace("txt", "down")]),
            state.words ? "words" : "",
            state.up ? `up-${state.up}` : "",
            state.down ? `down-${state.down}` : "",
            ...FLAGS.map(([id]) => id).filter((id) => state.flags.has(id)),
        ].filter(Boolean);
        const url = new URL(location.href);
        if (lab) {
            if (words.join(",") !== DEFAULT_LOOK) url.searchParams.set("a", words.join(","));
            else url.searchParams.delete("a");
        } else {
            url.searchParams.delete("a"); // leftover lab URLs must not stick on the live first page
        }
        // keep the commas readable in the address bar (URLSearchParams writes them as %2C)
        history.replaceState(history.state, "", url.toString().replace(/%2C/gi, ","));
        panel?.render();
    };

    // ---- things that follow the pointer (and drift on their own when it's left alone) ----
    const wanted = (id: CompId) => () => state.comp === id && inView && !state.flags.has("grid") && !state.flags.has("still");
    // the techwear compositions drawn on canvases (src/lib/angelTech.ts) redraw when a switch changes the angel
    const drawn = [setupSpecimen(root, wanted("specimen")), setupExploded(root, wanted("exploded")), setupScan(root, wanted("scan")), setupPass(root, wanted("pass")), setupResolve(root, wanted("resolve"))];
    const followers = [parallax(root, "727", wanted("727")), parallax(root, "contrast", () => wanted("contrast")() && !root.classList.contains("is-flying"), 0.5), lensFollower(root, wanted("lens")), reededFollower(root, wanted("reeded")), mirrorFollower(root, wanted("mirror")), ...drawn];
    const syncFollowers = () => followers.forEach((f) => f.sync());
    // the fly holds the current parallax offset instead of dropping it, then lets the follow ease again
    root.addEventListener("contrastfly", syncFollowers);

    let inView = false;
    onView(
        page,
        () => {
            inView = true;
            root.classList.add("is-in");
            root.classList.remove("is-off");
            syncFollowers();
        },
        () => {
            inView = false;
            root.classList.add("is-off"); // .is-in stays: the entrance plays once; everything pauses off screen
            syncFollowers();
        },
        0.3,
    );

    // in the overview, a click on a composition opens it
    root.addEventListener("click", (e) => {
        if (!state.flags.has("grid")) return;
        const comp = (e.target as HTMLElement).closest<HTMLElement>(".ag-comp");
        if (!comp) return;
        state.comp = comp.dataset.comp as CompId;
        state.flags.delete("grid");
        apply();
        page.scrollIntoView();
    });

    const step = <T extends string>(list: readonly T[], current: T, by: number) =>
        list[(list.indexOf(current) + by + list.length) % list.length];

    const panel = lab && import.meta.env.DEV ? setupPanel(root, state, available, apply) : null;

    // ←/→ steps through the compositions (shift: through the headline fonts) while the scene is on screen
    if (lab && import.meta.env.DEV) {
        window.addEventListener("keydown", (e) => {
            if (!inView || e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.target instanceof HTMLElement && e.target.closest("input, select, textarea, [contenteditable]")) return;
            if (e.key === "g" && !e.shiftKey) {
                if (state.flags.has("grid")) state.flags.delete("grid");
                else state.flags.add("grid");
                apply();
                return;
            }
            // Contrast: 1 to 4 step through its top, bottom and the two lines' type switches (shift: back)
            const ct = ({ Digit1: "top", Digit2: "bot", Digit3: "txtUp", Digit4: "txtDown" } as const)[e.code as "Digit1"];
            if (ct && state.comp === "contrast") {
                state[ct] = step(CT[ct], state[ct], e.shiftKey ? -1 : 1);
                apply();
                return;
            }
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            const by = e.key === "ArrowLeft" ? -1 : 1;
            if (e.shiftKey) state.type = step(TYPE_IDS, state.type, by);
            else state.comp = step(available, state.comp, by) as CompId;
            apply();
        });
    }

    apply();
    setupContrastFly(root);
}

// The live hero's camera test. Depth is the floor's: a line m away sits 2400/m below the horizon. The camera
// advances until it has passed the floor blocks and the title, then comes back. The frame stays where it is.
export function setupContrastFly(root: HTMLElement) {
    const button = root.querySelector<HTMLButtonElement>(".ct-dive");
    const back = root.querySelector<HTMLButtonElement>(".ct-back");
    const diveSlot = root.querySelector<HTMLElement>(".ct-dive-slot");
    const comp = root.querySelector<HTMLElement>(".ag-contrast");
    if (!button || !back || !comp) return;

    const HORIZON = 540;
    const FLOOR_X = 860;
    const TITLE_Z = 20;
    const SKY_Z = 64;
    const CAM_END = 24;
    const floorRun = Array.from({ length: 97 }, (_, i) => i - 48);
    const minor = comp.querySelector<SVGPathElement>(".ct-floor-minor");
    const major = comp.querySelector<SVGPathElement>(".ct-floor-major");
    const minorD = minor?.getAttribute("d") ?? "";
    const majorD = major?.getAttribute("d") ?? "";

    const orth = (i: number) => `M${FLOOR_X},${HORIZON}L${FLOOR_X + 600 * i},${HORIZON + 2400}`;
    const cross = (m: number, cam: number) => {
        const left = m - cam;
        if (left < 0.4) return "";
        return `M-2600,${(HORIZON + 2400 / left).toFixed(1)}H4520`;
    };
    const floorPath = (cam: number, majorOnly: boolean) =>
        [
            floorRun.filter((i) => (i % 4 === 0) === majorOnly).map(orth),
            Array.from({ length: majorOnly ? 24 : 95 }, (_, i) => (majorOnly ? (i + 1) * 4 : i + 2))
                .filter((m) => majorOnly || m % 4 !== 0)
                .map((m) => cross(m, cam)),
        ]
            .flat()
            .join("");

    const depthOf = (el: HTMLElement) => {
        const foot = el.offsetTop + el.offsetHeight;
        return 2400 / Math.max(40, foot - HORIZON);
    };

    const place = (el: HTMLElement | SVGElement, depth: number, cam: number, vx: number, vy: number) => {
        const left = depth - cam;
        if (left < 0.7) {
            el.style.visibility = "hidden";
            el.style.setProperty("opacity", "0", "important");
            return;
        }
        const rel = depth / left;
        el.style.visibility = "";
        if (rel > 4.2) el.style.setProperty("opacity", String(Math.max(0, 1 - (rel - 4.2) / 2.2)), "important");
        else el.style.removeProperty("opacity");
        if (el instanceof SVGElement) {
            el.style.transformBox = "view-box";
            el.style.transformOrigin = `${vx}px ${vy}px`;
        } else if (el.classList.contains("ct-frame")) {
            // the sky frame is shifted into the bleed; its children are still in stage pixels
            el.style.transformOrigin = `${vx}px ${vy}px`;
        } else {
            el.style.transformOrigin = `${vx - el.offsetLeft}px ${vy - el.offsetTop}px`;
        }
        el.style.transform = `scale(${rel.toFixed(4)})`;
    };

    const clear = (el: HTMLElement | SVGElement) => {
        el.style.visibility = "";
        el.style.opacity = "";
        el.style.transform = "";
        el.style.transformOrigin = "";
        el.style.transformBox = "";
    };

    const blocks = [...comp.querySelectorAll<HTMLElement>(".ct-mono")];
    const marks = [...comp.querySelectorAll<SVGPolygonElement>(".ct-dither")];
    const title = comp.querySelector<HTMLElement>(".ct-sanctum");
    const asides = [...comp.querySelectorAll<HTMLElement>(".ct-aside")];
    const sky = comp.querySelector<HTMLElement>(".ct-high .ct-frame");
    const horizon = comp.querySelector<HTMLElement>(".ct-fly-horizon");
    const stage = comp.querySelector<HTMLElement>(".ag-stage");
    const HORIZON_DELAY = 1000;
    let horizonDelayAt = 0;
    const arriveCopy = root.querySelector<HTMLElement>(".ct-arrive-copy");
    const arriveSlab = root.querySelector<HTMLElement>(".ct-arrive-slab");
    const skyMarks = [...new Set([
        ...comp.querySelectorAll<SVGElement>(".ct-high .ct-virgo"),
        ...[...comp.querySelectorAll<SVGElement>(".ct-high .ct-star")].map((star) => star.ownerSVGElement).filter((svg): svg is SVGSVGElement => !!svg),
    ])];
    const fadeSky = (cam: number) => {
        const shown = String(1 - Math.min(1, Math.max(0, cam / CAM_END)));
        for (const mark of skyMarks) mark.style.setProperty("opacity", shown, "important");
    };

    const draw = (cam: number) => {
        if (minor) minor.setAttribute("d", cam === 0 ? minorD : floorPath(cam, false));
        if (major) major.setAttribute("d", cam === 0 ? majorD : floorPath(cam, true));
        for (const block of blocks) place(block, depthOf(block), cam, FLOOR_X, HORIZON);
        for (const mark of marks) {
            const box = mark.getBBox();
            const owner = blocks.reduce((best, block) => (Math.abs(block.offsetLeft - box.x) < Math.abs(best.offsetLeft - box.x) ? block : best));
            place(mark, depthOf(owner), cam, FLOOR_X, HORIZON);
        }
        if (title) place(title, TITLE_Z, cam, 960, HORIZON);
        for (const aside of asides) place(aside, TITLE_Z, cam, 960, HORIZON);
        if (sky) place(sky, SKY_Z, cam, 960, HORIZON);
        fadeSky(cam);
        syncArrival(cam);
    };

    // Icarus: the eclipse retracts while the horizon drops over the techwear floor.
    const DROP_MS = 2400;
    const eclipse = horizon ? [...horizon.querySelectorAll<HTMLElement>(".ct-sun, .ct-corona, .ct-sunrays")] : [];
    const flare = horizon?.querySelector<HTMLElement>(".ct-flare") ?? null;
    const constellation = horizon ? [...horizon.querySelectorAll<SVGElement>(".ct-dial, .ct-moon, circle")] : [];
    const meetStars = [...root.querySelectorAll<HTMLElement>(".ct-edge-star.is-l, .ct-edge-star.is-r")];
    const fadeOut = (el: HTMLElement | SVGElement, t: number) => el.style.setProperty("opacity", String(1 - t), "important");
    // --cut is in the bleed halves. The visible floor ends at the window bottom, not at the bottom of the 2600px bleed.
    const cutAt = (t: number) => {
        const k = Number(comp.dataset.k) || 1;
        const travel = comp.getBoundingClientRect().height / (2 * k) + 8;
        return 3140 + t * travel;
    };

    const easeIn = (t: number) => t * t * t;
    const setDrop = (t: number, raw = t) => {
        const leave = easeIn(Math.min(1, raw / 0.34));
        const fade = easeIn(Math.min(1, raw / 0.32));
        comp.style.setProperty("--cut", `${cutAt(t).toFixed(1)}px`);
        comp.style.setProperty("--drop", String(t));
        if (arriveCopy) {
            arriveCopy.style.opacity = "1";
            for (const line of arriveCopy.querySelectorAll<HTMLElement>(".ct-arrive-title, .ct-arrive-reflect")) {
                line.style.opacity = String((line.classList.contains("ct-arrive-reflect") ? 0.22 : 1) * (1 - leave));
                line.style.translate = `0 ${(-32 * leave).toFixed(2)}px`;
            }
        }
        if (arriveSlab) {
            arriveSlab.style.opacity = String(1 - fade);
            arriveSlab.style.translate = `0 ${(32 * fade).toFixed(2)}px`;
        }
        for (const el of eclipse) {
            el.style.transform = `scale(${(1 - t).toFixed(4)})`;
            el.style.opacity = String(1 - t);
        }
        if (flare) {
            const gone = Math.min(1, t / 0.12);
            flare.style.opacity = String(1 - gone);
            flare.style.transform = `scaleX(${(1 - gone).toFixed(4)})`;
        }
        for (const el of constellation) fadeOut(el, Math.min(1, t / 0.4));
        for (const el of meetStars) fadeOut(el, Math.min(1, t / 0.22));
    };

    const resetDrop = () => {
        comp.style.removeProperty("--cut");
        comp.style.removeProperty("--drop");
        if (arriveCopy) {
            arriveCopy.style.opacity = "";
            for (const line of arriveCopy.querySelectorAll<HTMLElement>(".ct-arrive-title, .ct-arrive-reflect")) {
                line.style.opacity = "";
                line.style.translate = "";
            }
        }
        if (arriveSlab) {
            arriveSlab.style.opacity = "";
            arriveSlab.style.translate = "";
            const box = arriveSlab.querySelector<HTMLElement>(".ct-arrive-box");
            if (box) {
                box.style.backdropFilter = "";
                box.style.webkitBackdropFilter = "";
                box.style.background = "";
            }
        }
        for (const el of eclipse) {
            el.style.transform = "";
            el.style.opacity = "";
        }
        if (eclipseSvg) eclipseSvg.style.transform = "";
        if (flare) {
            flare.style.opacity = "";
            flare.style.transform = "";
        }
        for (const el of [...constellation, ...meetStars]) el.style.removeProperty("opacity");
    };

    const rest = () => {
        if (minor) minor.setAttribute("d", minorD);
        if (major) major.setAttribute("d", majorD);
        for (const el of [...blocks, ...marks, ...asides, title, sky, horizon]) if (el) clear(el);
        for (const mark of skyMarks) mark.style.removeProperty("opacity");
        if (horizon) horizon.style.opacity = "0";
        horizonDelayAt = 0;
        travelerApproach = false;
        hideTraveler();
        resetDrop();
        resetIcarus();
        root.classList.remove("is-flying");
        root.dispatchEvent(new Event("contrastfly"));
        button.hidden = false;
        button.disabled = false;
        back.hidden = true;
        back.disabled = false;
    };

    const showEnter = () => {
        rest();
        if (!diveSlot || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        diveSlot.classList.remove("is-back");
        void diveSlot.offsetWidth;
        diveSlot.classList.add("is-back");
    };

    const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

    const arrive = root.querySelector<HTMLElement>(".ct-arrive");
    const slab = root.querySelector<HTMLElement>(".ct-arrive-slab");
    const liveTraveler = !!arriveCopy?.querySelector(".ct-arrive-reflect");
    const TRAVEL_START = 0.52;
    const ECLIPSE_START = 0.92;
    const eclipseSvg = horizon?.querySelector<SVGElement>(".ag-svg") ?? null;
    let travelerApproach = false;
    let travelerRetreat = false;

    const showTraveler = (scale: number, shown = 1) => {
        if (!arrive || !arriveCopy) return;
        arrive.hidden = false;
        arrive.classList.add("is-shown");
        arrive.setAttribute("aria-hidden", "false");
        arriveCopy.classList.add("is-in");
        arriveCopy.style.opacity = String(shown);
        arriveCopy.style.scale = scale.toFixed(4);
        for (const line of arriveCopy.querySelectorAll<HTMLElement>(".ct-arrive-title, .ct-arrive-reflect")) {
            line.style.opacity = String((line.classList.contains("ct-arrive-reflect") ? 0.22 : 1) * shown);
            line.style.translate = "0 0";
        }
    };

    const hideTraveler = () => {
        travelerRetreat = false;
        if (!arriveCopy) return;
        arriveCopy.style.scale = "";
        arriveCopy.style.opacity = "";
    };

    const placeEclipse = (shown: number) => {
        const scale = (ECLIPSE_START + (1 - ECLIPSE_START) * shown).toFixed(4);
        for (const el of eclipse) el.style.transform = `scale(${scale})`;
        if (eclipseSvg) {
            eclipseSvg.style.transformOrigin = "1180px 540px";
            eclipseSvg.style.transform = `scale(${scale})`;
        }
    };

    // Eclipse and traveler share the camera's arrival: both fade in and grow, and both finish when the camera stops.
    const syncArrival = (cam: number) => {
        if (!horizon) return;
        let shown: number | null = null;
        if (horizonDelayAt) {
            const waited = performance.now() - horizonDelayAt;
            const span = Math.max(1, FLY_MS - HORIZON_DELAY);
            shown = ease(Math.min(1, Math.max(0, (waited - HORIZON_DELAY) / span)));
            horizon.style.opacity = String(shown);
        } else if (travelerRetreat) {
            shown = Math.min(1, Math.max(0, cam / CAM_END));
            horizon.style.opacity = String(shown);
        } else {
            horizon.style.opacity = String(Math.min(1, cam / CAM_END));
        }
        if (shown === null) return;
        placeEclipse(shown);
        if (!liveTraveler || !arriveCopy) return;
        if (!travelerApproach && !travelerRetreat) return;
        if (shown <= 0) {
            arriveCopy.style.opacity = "0";
            arriveCopy.style.scale = String(TRAVEL_START);
            return;
        }
        showTraveler(TRAVEL_START + (1 - TRAVEL_START) * shown, shown);
    };

    let arrivalShown = false;

    // display:none skips layout and the slab's backdrop filter. The first reveal then stalls the fade.
    // Paint those layers once, still invisible, so Enter only has to change opacity.
    const prepareArrival = () => {
        if (!arrive) return;
        arrive.hidden = false;
        if (!arrivalShown) arrive.setAttribute("aria-hidden", "true");
        const copy = arrive.querySelector<HTMLElement>(".ct-arrive-copy");
        if (copy && !arrivalShown && !travelerApproach && !travelerRetreat) {
            copy.style.opacity = "0";
            if (liveTraveler) copy.style.scale = String(TRAVEL_START);
            for (const line of copy.querySelectorAll<HTMLElement>(".ct-arrive-title, .ct-arrive-reflect")) {
                line.style.opacity = "0";
                line.style.translate = liveTraveler ? "0 0" : "0 -32px";
            }
        }
        if (slab) {
            slab.hidden = false;
            slab.classList.add("is-prepared");
            if (!arrivalShown) {
                slab.classList.remove("is-in", "is-shown");
                slab.style.setProperty("--arrive", "0");
            }
        }
        void arrive.offsetHeight;
        if (slab) void slab.offsetHeight;
    };

    const clearArrival = () => {
        if (!arrive || !arrivalShown) return;
        arrivalShown = false;
        arrive.classList.remove("is-shown");
        arrive.setAttribute("aria-hidden", "true");
        const copy = arrive.querySelector<HTMLElement>(".ct-arrive-copy");
        if (copy) {
            copy.classList.remove("is-in");
            copy.style.opacity = "0";
            copy.style.scale = "";
            for (const line of copy.querySelectorAll<HTMLElement>(".ct-arrive-title, .ct-arrive-intro, .ct-arrive-reflect")) {
                line.style.opacity = "";
                line.style.translate = "";
            }
        }
        if (slab) {
            slab.classList.remove("is-in", "is-fading", "is-shown");
            slab.style.setProperty("--arrive", "0");
        }
        back.style.opacity = "";
    };

    const fadeOutArrival = () => {
        const copy = arrive?.querySelector<HTMLElement>(".ct-arrive-copy");
        if (!arrive || !arrivalShown || !copy) {
            clearArrival();
            back.hidden = true;
            return;
        }
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            clearArrival();
            back.hidden = true;
            return;
        }
        if (!liveTraveler) copy.classList.remove("is-in");
        if (slab) {
            slab.classList.remove("is-in");
            slab.classList.add("is-fading");
        }
        if (liveTraveler) travelerRetreat = true;
        const started = performance.now();
        const fadeMs = 1100;
        const tick = (now: number) => {
            const shown = 1 - ease(Math.min(1, (now - started) / fadeMs));
            if (!liveTraveler) copy.style.opacity = String(shown);
            back.style.opacity = String(shown);
            if (slab) slab.style.setProperty("--arrive", String(shown));
            if (shown > 0) {
                requestAnimationFrame(tick);
                return;
            }
            if (!liveTraveler) clearArrival();
            back.hidden = true;
        };
        requestAnimationFrame(tick);
    };

    const fadeArrival = () => {
        const copy = arrive?.querySelector<HTMLElement>(".ct-arrive-copy");
        if (!arrive || !copy) {
            rest();
            return;
        }
        prepareArrival();
        arrivalShown = true;
        arrive.classList.add("is-shown");
        arrive.setAttribute("aria-hidden", "false");
        const title = copy.querySelector<HTMLElement>(".ct-arrive-title");
        const reflect = copy.querySelector<HTMLElement>(".ct-arrive-reflect");
        const placeLine = (line: HTMLElement | null, shown: number) => {
            if (!line) return;
            line.style.opacity = String((line.classList.contains("ct-arrive-reflect") ? 0.22 : 1) * shown);
            line.style.translate = `0 ${(-32 * (1 - shown)).toFixed(2)}px`;
        };
        if (liveTraveler) {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) showTraveler(1);
        } else {
            copy.style.opacity = "1";
            placeLine(title, 0);
            placeLine(reflect, 0);
        }
        if (slab) {
            slab.classList.remove("is-in", "is-fading");
            slab.classList.add("is-shown");
            slab.style.setProperty("--arrive", "0");
            slab.style.translate = "0 32px";
        }
        const started = performance.now();
        const fadeMs = 950;
        const tick = (now: number) => {
            const elapsed = now - started;
            const titleShown = Math.min(1, elapsed / fadeMs);
            if (!liveTraveler) {
                placeLine(title, titleShown);
                placeLine(reflect, titleShown);
            }
            if (slab) {
                slab.style.setProperty("--arrive", String(titleShown));
                slab.style.translate = `0 ${(32 * (1 - titleShown)).toFixed(2)}px`;
                if (titleShown > 0) slab.classList.add("is-fading");
            }
            if (titleShown < 1) {
                requestAnimationFrame(tick);
                return;
            }
            if (!liveTraveler) {
                copy.style.opacity = "";
                placeLine(title, 1);
                placeLine(reflect, 1);
                if (title) {
                    title.style.opacity = "";
                    title.style.translate = "";
                }
                if (reflect) {
                    reflect.style.opacity = "";
                    reflect.style.translate = "";
                }
            }
            copy.classList.add("is-in");
            if (slab) {
                slab.classList.add("is-in");
                slab.classList.remove("is-fading");
                slab.style.removeProperty("--arrive");
                slab.style.translate = "";
            }
            button.hidden = true;
            back.hidden = false;
            back.disabled = false;
        };
        requestAnimationFrame(tick);
    };

    const snapArrival = () => {
        const copy = arrive?.querySelector<HTMLElement>(".ct-arrive-copy");
        if (!arrive || !copy) return;
        prepareArrival();
        arrivalShown = true;
        arrive.classList.add("is-shown");
        arrive.setAttribute("aria-hidden", "false");
        copy.style.opacity = "";
        copy.style.scale = "";
        copy.classList.add("is-in");
        travelerApproach = false;
        for (const line of copy.querySelectorAll<HTMLElement>(".ct-arrive-title, .ct-arrive-reflect")) {
            line.style.opacity = "";
            line.style.translate = "";
        }
        if (slab) slab.style.translate = "";
        if (slab) {
            slab.classList.add("is-in", "is-shown");
            slab.classList.remove("is-fading", "is-prepared");
            slab.style.removeProperty("--arrive");
        }
        button.hidden = true;
        back.hidden = false;
        back.disabled = false;
        back.style.opacity = "";
        if (arriveSlab) arriveSlab.style.pointerEvents = "";
        resetDrop();
    };

    // 1600ms was the previous forward move; 30% slower is that duration divided by 0.7
    const FLY_MS = 1600 / 0.7;
    // Layer 02 starts fading in before the camera has fully stopped
    const FADE_LEAD_MS = 500;
    let flying = false;

    // Designs drops the horizon until the upper half has replaced the floor, then Icarus opens.
    const icarus = root.querySelector<HTMLButtonElement>(".ct-icarus");
    const icarusPlace = document.querySelector<HTMLElement>("#layer-02.l02-place");
    let icarusOpen = false;

    let icarusHold = 0;
    const resetIcarus = () => {
        window.clearTimeout(icarusHold);
        icarusHold = 0;
        icarusOpen = false;
        if (icarusPlace) {
            icarusPlace.classList.remove("is-in");
            icarusPlace.classList.add("is-preparing");
            icarusPlace.hidden = false;
            icarusPlace.setAttribute("aria-hidden", "true");
        }
        document.body.classList.remove("is-icarus");
        document.dispatchEvent(new Event("icarus"));
    };

    const showIcarus = () => {
        if (!icarusPlace) return;
        icarusOpen = true;
        icarusPlace.hidden = false;
        icarusPlace.classList.remove("is-preparing");
        icarusPlace.removeAttribute("aria-hidden");
        document.body.classList.add("is-icarus");
        document.dispatchEvent(new Event("icarus"));
        icarusPlace.classList.add("is-in");
        clear(back);
        back.hidden = false;
        back.disabled = false;
        back.style.opacity = "";
    };

    const leaveIcarus = (done: () => void) => {
        resetIcarus();
        resetDrop();
        horizonDelayAt = 0;
        draw(CAM_END);
        if (horizon) horizon.style.opacity = "1";
        root.classList.remove("is-flying");
        snapArrival();
        done();
    };

    const flyTo = (from: number, to: number, done: () => void, early?: () => void, duration = FLY_MS) => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            horizonDelayAt = 0;
            draw(to);
            if (horizon && to > 0) horizon.style.opacity = "1";
            if (travelerApproach && liveTraveler && to > 0) {
                travelerApproach = false;
                showTraveler(1);
            }
            early?.();
            done();
            return;
        }
        const started = performance.now();
        let earlyDone = !early;
        const tick = (now: number) => {
            const t = now - started;
            if (!earlyDone && t >= duration - FADE_LEAD_MS) {
                earlyDone = true;
                early!();
            }
            if (t < duration) {
                draw(from + (to - from) * ease(t / duration));
                requestAnimationFrame(tick);
                return;
            }
            draw(to);
            if (travelerApproach && liveTraveler && to > 0) {
                travelerApproach = false;
                showTraveler(1);
                placeEclipse(1);
            }
            if (!earlyDone) {
                earlyDone = true;
                early!();
            }
            done();
        };
        requestAnimationFrame(tick);
    };

    const pageId = root.closest(".page")?.id;
    document.addEventListener("page-change", (event) => {
        const id = (event as CustomEvent<{ id: string }>).detail?.id;
        if (id && id !== pageId) {
            clearArrival();
            rest();
        }
    });

    const warmArrival = () => {
        void Promise.all([
            document.fonts.load('400 100px Cinzel'),
            document.fonts.load('400 48px "PirataOne-Regular"'),
        ]).then(() => prepareArrival());
    };
    warmArrival();

    button.addEventListener("click", () => {
        if (flying || button.disabled) return;
        flying = true;
        prepareArrival();
        if (icarusPlace) {
            icarusPlace.classList.add("is-preparing");
            icarusPlace.hidden = false;
            for (const img of icarusPlace.querySelectorAll("img")) void img.decode().catch(() => undefined);
        }
        button.disabled = true;
        button.hidden = true;
        diveSlot?.classList.remove("is-back");
        back.disabled = true;
        travelerApproach = liveTraveler;
        root.classList.add("is-flying");
        root.dispatchEvent(new Event("contrastfly"));
        horizonDelayAt = performance.now();
        flyTo(
            0,
            CAM_END,
            () => {
                flying = false;
            },
            fadeArrival,
        );
    });

    back.addEventListener("click", () => {
        if (flying || back.hidden) return;
        flying = true;
        back.disabled = true;
        if (icarusOpen) {
            leaveIcarus(() => {
                flying = false;
            });
            return;
        }
        fadeOutArrival();
        root.classList.add("is-flying");
        root.dispatchEvent(new Event("contrastfly"));
        horizonDelayAt = 0;
        draw(CAM_END);
        flyTo(CAM_END, 0, () => {
            if (liveTraveler) clearArrival();
            showEnter();
            flying = false;
        });
    });

    icarus?.addEventListener("click", () => {
        if (flying || icarusOpen || !arrivalShown) return;
        flying = true;
        back.disabled = true;
        if (arriveSlab) {
            arriveSlab.style.pointerEvents = "none";
            // Opacity below 1 drops the invert backdrop, which flashes the box pale. Hold the dark fill, then fade.
            const box = arriveSlab.querySelector<HTMLElement>(".ct-arrive-box");
            if (box) {
                box.style.backdropFilter = "none";
                box.style.webkitBackdropFilter = "none";
                box.style.background = "rgb(12, 12, 14)";
            }
        }
        const finish = () => {
            setDrop(1);
            // Leave the emptied contrast scene up for a beat before Icarus builds in.
            icarusHold = window.setTimeout(() => {
                icarusHold = 0;
                showIcarus();
                flying = false;
            }, 1000);
        };
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            finish();
            return;
        }
        const started = performance.now();
        const tick = (now: number) => {
            const t = Math.min(1, (now - started) / DROP_MS);
            setDrop(easeIn(t), t);
            if (t < 1) {
                requestAnimationFrame(tick);
                return;
            }
            finish();
        };
        requestAnimationFrame(tick);
    });
}

// ---------------------------------------------------------------------------------------------------------------
// A stacked lockup (727's headline): three absolutely placed words, the first big and the other two stacked beside
// it, sized so the stack is exactly as tall as the first word (top of its ink to its baseline; the "p" hangs below),
// from data-x, its ink starting at data-y: either the whole line data-w wide, or data-h tall and stretched sideways
// (--sx, on the element) to data-w. Measured from the glyphs' ink with
// a canvas, so it holds for any headline font. Each word is one line with line-height 1, so its baseline sits half the
// leading plus the font's ascent below its top.
const GAP = 0.1; // between the stacked lines, as a share of their size
const SPACE = 0.045; // between the word and the stack, as a share of the word's size
let measurer: CanvasRenderingContext2D | null = null;
function fitLockup(g: HTMLElement) {
    const [big, top, bottom] = [...g.children] as HTMLElement[];
    if (!big || !top || !bottom) return;
    const cs = getComputedStyle(big);
    measurer ??= document.createElement("canvas").getContext("2d");
    if (!measurer) return;
    measurer.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
    const ink = (t: HTMLElement) => {
        const m = measurer!.measureText(t.textContent ?? "");
        return {
            l: m.actualBoundingBoxLeft,
            w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
            a: m.actualBoundingBoxAscent,
            d: m.actualBoundingBoxDescent,
            // where the baseline falls in a 100 px line box
            base: (100 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent,
        };
    };
    const B = ink(big);
    const T = ink(top);
    const L = ink(bottom);
    const x = Number(g.dataset.x);
    const y = Number(g.dataset.y);
    const W = Number(g.dataset.w);
    // per 100 px of font: the stack's size relative to the big word
    const r = B.a / (T.a + T.d + L.a + GAP * 100);
    const natural = B.w + SPACE * 100 + r * Math.max(T.w, L.w); // the line's width per 100 px of the big word
    // data-h: as tall as that (top of the ink to the baseline), then stretched sideways (--sx) to exactly data-w;
    // otherwise sized to data-w
    const H = Number(g.dataset.h);
    const k1 = H > 0 ? H / B.a : W / natural;
    g.style.setProperty("--sx", H > 0 ? (W / (natural * k1)).toFixed(4) : "1");
    g.style.transformOrigin = `${x}px 0`; // the stretch keeps the left edge where it is
    const k2 = r * k1;
    const base = y + B.a * k1;
    const sx = x + (B.w + SPACE * 100) * k1;
    // k: font size / 100; (tx, ty): where the ink starts and where the baseline goes
    const put = (t: HTMLElement, m: ReturnType<typeof ink>, k: number, tx: number, ty: number) => {
        t.style.fontSize = `${(100 * k).toFixed(2)}px`;
        t.style.left = `${(tx + m.l * k).toFixed(1)}px`;
        t.style.top = `${(ty - m.base * k).toFixed(1)}px`;
    };
    put(big, B, k1, x, base);
    put(top, T, k2, sx, y + T.a * k2);
    put(bottom, L, k2, sx, base);
}

// The window's edges in stage pixels: the stage keeps 16:9, so a wider or taller window shows more ground past its
// sides. Set on the composition as --vx/--vy (the window's top-left), --vw/--vh, --hh (from the stage's middle to the
// window's bottom) and --ts (--hh / 1080), and kept in the dataset for fitLine. Contrast lays its hero half out by them.
function setView(comp: HTMLElement) {
    const stage = comp.querySelector<HTMLElement>(".ag-stage");
    if (!stage) return;
    const s = stage.getBoundingClientRect();
    const c = comp.getBoundingClientRect();
    if (s.width === 0) return;
    const k = s.width / 1920;
    const v = { vx: (c.left - s.left) / k, vy: (c.top - s.top) / k, vw: c.width / k, vh: c.height / k, k };
    const hh = v.vy + v.vh - 540;
    Object.assign(comp.dataset, { vx: v.vx, vw: v.vw, k: v.k });
    comp.style.setProperty("--vx", `${v.vx.toFixed(1)}px`);
    comp.style.setProperty("--vy", `${v.vy.toFixed(1)}px`);
    comp.style.setProperty("--vw", `${v.vw.toFixed(1)}px`);
    comp.style.setProperty("--vh", `${v.vh.toFixed(1)}px`);
    comp.style.setProperty("--hh", `${hh.toFixed(1)}px`);
    comp.style.setProperty("--ts", (hh / 1080).toFixed(4));
}

// One line of type fitted by its ink (canvas metrics, so the side bearings don't count), standing on data-y
// (data-anchor="base": its baseline) or hanging from it (data-anchor="top": the top of its ink), stretched data-sy
// times taller from the baseline; data-dy moves it down (in screen px). data-ls: its letter spacing in em (as in its CSS). Its span is data-x0 to data-x1
// on the stage, or, with data-l / data-r, that far in from the window's left and right edges (in screen px). Sized to
// fill the span, times data-size, or at data-px (a font size in screen px); then set against data-align (left, the default, or right).
function fitLine(el: HTMLElement) {
    const cs = getComputedStyle(el);
    measurer ??= document.createElement("canvas").getContext("2d");
    if (!measurer) return;
    const typed = el.textContent?.trim() ?? "";
    const text = cs.textTransform === "uppercase" ? typed.toUpperCase() : typed;
    measurer.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
    measurer.letterSpacing = `${Number(el.dataset.ls ?? 0) * 100}px`;
    const m = measurer.measureText(text);
    measurer.letterSpacing = "0px";
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    if (w <= 0) return;
    let x0 = Number(el.dataset.x0 ?? 0);
    let x1 = Number(el.dataset.x1 ?? 1920);
    const view = el.closest<HTMLElement>(".ag-comp")?.dataset;
    if (el.dataset.l !== undefined && view?.vx) {
        const k = Number(view.k);
        x0 = Number(view.vx) + Number(el.dataset.l) / k;
        x1 = Number(view.vx) + Number(view.vw) - Number(el.dataset.r ?? 0) / k;
    }
    const px = Number(el.dataset.px ?? 0);
    // (a set size still never runs off a narrow window: at most the window's width, less the line's edge on both sides)
    const widest = (Number(view?.vw ?? 1920) - (2 * Math.min(Number(el.dataset.l ?? 0), Number(el.dataset.r ?? 0))) / Number(view?.k ?? 1)) / w;
    const k = px && view?.k ? Math.min(px / Number(view.k) / 100, widest) : ((x1 - x0) / w) * Number(el.dataset.size ?? 1);
    const start = el.dataset.align === "right" ? x1 - w * k : x0;
    const sy = Number(el.dataset.sy ?? 1);
    const base = ((100 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent) * k;
    const y = Number(el.dataset.y) + Number(el.dataset.dy ?? 0) / Number(view?.k ?? 1);
    // the line pivots (its stretch, and any tilt or mirror an effect adds) on data-y: its baseline when it stands on
    // it, the top of its ink when it hangs from it. --ink-t / --ink-b: the top of its ink and its baseline, down from
    // the element's top (before the stretch), for effects that need them (masks, slices, mirrors).
    const inkTop = base - m.actualBoundingBoxAscent * k;
    const pivot = el.dataset.anchor === "top" ? inkTop : base;
    el.style.fontSize = `${(100 * k).toFixed(2)}px`;
    el.style.left = `${(start + m.actualBoundingBoxLeft * k).toFixed(1)}px`;
    el.style.top = `${(y - pivot).toFixed(1)}px`;
    el.style.transformOrigin = `50% ${pivot.toFixed(1)}px`;
    el.style.setProperty("--ink-t", `${inkTop.toFixed(1)}px`);
    el.style.setProperty("--ink-b", `${base.toFixed(1)}px`);
    el.style.scale = `1 ${sy}`;
}

// Where a line's ink really is, in em: its left and right edges from where it starts, and the top and bottom of its
// letters from the baseline. Read off the drawn pixels: canvas text metrics are rounded too coarsely for giant type (by
// up to 8px at 500px). Top and bottom are the middle value over the letters, so one tall capital doesn't count; high and low are the outermost.
type Ink = { left: number; right: number; top: number; bottom: number; high: number; low: number };
const inks = new Map<string, Ink>();
function inkOf(text: string, font: (px: number) => string): Ink | null {
    const key = `${font(0)}|${text}`;
    const known = inks.get(key);
    if (known) return known;
    const S = 400; // drawn at this size
    const canvas = document.createElement("canvas");
    const g = canvas.getContext("2d", { willReadFrequently: true });
    if (!g) return null;
    g.font = font(S);
    canvas.width = Math.ceil(g.measureText(text).width) + 2 * S;
    canvas.height = 3 * S;
    const edges = (t: string) => {
        g.clearRect(0, 0, canvas.width, canvas.height);
        g.font = font(S); // (setting the canvas size resets it)
        g.fillText(t, S, 2 * S);
        const { data, width, height } = g.getImageData(0, 0, canvas.width, canvas.height);
        let [l, r, top, b] = [width, 0, height, 0];
        for (let y = 0; y < height; y++)
            for (let x = 0; x < width; x++)
                if (data[(y * width + x) * 4 + 3] > 127) {
                    l = Math.min(l, x);
                    r = Math.max(r, x + 1);
                    top = Math.min(top, y);
                    b = Math.max(b, y + 1);
                }
        return { left: l / S - 1, right: r / S - 1, top: top / S - 2, bottom: b / S - 2 };
    };
    const line = edges(text);
    if (line.right <= line.left) return null;
    const letters = [...text].filter((ch) => ch.trim()).map(edges);
    const middle = (v: number[]) => v.sort((a, b) => a - b)[Math.floor(v.length / 2)];
    const ink = { left: line.left, right: line.right, top: middle(letters.map((e) => e.top)), bottom: middle(letters.map((e) => e.bottom)), high: line.top, low: line.bottom };
    inks.set(key, ink);
    return ink;
}

// One line of type centred on the stage point data-centre ("x,y"), data-w wide, both by its ink: a line through the
// point cuts the letters exactly in half. Or hung from its top right corner, data-corner ("x,y"): its ink ends at x and
// its tallest letter starts at y. With data-h it is at most that tall, so it keeps to its place in any font.
function centreLine(el: HTMLElement) {
    const cs = getComputedStyle(el);
    const font = (px: number) => `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
    const typed = el.textContent?.trim() ?? "";
    const text = cs.textTransform === "uppercase" ? typed.toUpperCase() : typed;
    const ink = inkOf(text, font);
    measurer ??= document.createElement("canvas").getContext("2d");
    if (!ink || !measurer) return;
    const corner = el.dataset.corner;
    const [x, y] = (corner ?? el.dataset.centre!).split(",").map(Number);
    const size = Math.min(Number(el.dataset.w) / (ink.right - ink.left), Number(el.dataset.h ?? Infinity) / (ink.low - ink.high));
    measurer.font = font(size);
    const m = measurer.measureText(text);
    // the baseline, down from the element's top (line-height: 1)
    const base = (size - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
    el.style.fontSize = `${size.toFixed(2)}px`;
    el.style.left = `${(x - (corner ? ink.right : (ink.left + ink.right) / 2) * size).toFixed(1)}px`;
    el.style.top = `${(y - base - (corner ? ink.high : (ink.top + ink.bottom) / 2) * size).toFixed(1)}px`;
}

// 727 and Contrast: the ground drifts a little against the pointer (--px / --py, -1 to 1; each layer multiplies them
// by its own --k). strength scales the whole composition's drift. Left alone, it stays where it is.
function parallax(root: HTMLElement, id: string, wanted: () => boolean, strength = 1) {
    const comp = root.querySelector<HTMLElement>(`.ag-comp[data-comp="${id}"]`);
    if (!comp) return { sync() {} };
    let last = { x: 960, y: 540 };
    return setupFollow(
        root,
        id,
        wanted,
        last,
        () => last,
        (p) => {
            last = { ...p };
            comp.style.setProperty("--px", (clamp((p.x - 960) / 960, -1, 1) * strength).toFixed(4));
            comp.style.setProperty("--py", (clamp((p.y - 540) / 540, -1, 1) * strength).toFixed(4));
        },
    );
}

// ---------------------------------------------------------------------------------------------------------------
// Pointer followers (src/lib/follow.ts): something in a composition eases towards the pointer.
// Lens: the magnifier (.ln-lens is moved by --lx / --ly; CSS does the magnifying). Wanders in a figure-eight.
function lensFollower(root: HTMLElement, wanted: () => boolean) {
    const lensEl = root.querySelector<HTMLElement>(".ln-lens");
    if (!lensEl) return { sync() {} };
    const home = { x: Number(lensEl.dataset.x ?? 1150), y: Number(lensEl.dataset.y ?? 430) };
    return setupFollow(
        root,
        "lens",
        wanted,
        home,
        (t) => ({ x: home.x + 190 * Math.sin(t * 0.31), y: home.y + 110 * Math.sin(t * 0.62 + 1) }),
        (p) => {
            lensEl.style.setProperty("--lx", `${p.x.toFixed(1)}px`);
            lensEl.style.setProperty("--ly", `${p.y.toFixed(1)}px`);
        },
    );
}

// Reeded: the glass pane slides sideways under the pointer (centred on it), and drifts slowly across the face when
// left alone. The filter's region and its flute map move with the pane, so the flutes travel with the glass.
function reededFollower(root: HTMLElement, wanted: () => boolean) {
    const comp = root.querySelector<HTMLElement>('.ag-comp[data-comp="reeded"]');
    const filter = comp?.querySelector<SVGFilterElement>("#rd-flutes");
    const map = filter?.querySelector<SVGFEImageElement>("feImage");
    if (!comp || !filter || !map) return { sync() {} };
    const half = 260; // half the pane's width
    return setupFollow(
        root,
        "reeded",
        wanted,
        { x: 720 + half, y: 540 },
        (t) => ({ x: 720 + half + 170 * Math.sin(t * 0.21), y: 540 }),
        (p) => {
            const x = clamp(p.x - half, 60, 1340);
            comp.style.setProperty("--pane-x", `${x.toFixed(1)}px`);
            filter.setAttribute("x", (x - 40).toFixed(1));
            map.setAttribute("x", (x - 40).toFixed(1));
        },
    );
}

// Mirror: the line between the positive and the negative half follows the pointer; left alone, it settles back on
// the centre of the face.
function mirrorFollower(root: HTMLElement, wanted: () => boolean) {
    const comp = root.querySelector<HTMLElement>('.ag-comp[data-comp="mirror"]');
    if (!comp) return { sync() {} };
    const home = { x: 960, y: 540 };
    return setupFollow(
        root,
        "mirror",
        wanted,
        home,
        () => home,
        (p) => comp.style.setProperty("--split", `${clamp(p.x, 120, 1800).toFixed(1)}px`),
    );
}

// ---------------------------------------------------------------------------------------------------------------
// The dev panel (npm run dev only), bottom-left.
// Contrast's own switches: its decor, the two lines' type, letters and sizes (only while Contrast is open)
const ctRows = (state: Look) =>
    ([
        ["top", "contrast · top (Sanctum)", CT_TOP],
        ["bot", "contrast · bottom (techwear)", CT_BOT],
        ["txtUp", "contrast · type · Upload", CT_TXT],
        ["txtDown", "contrast · type · Download", CT_TXT],
    ] as const)
        .map(
            ([key, label, list], i) => `<em>${label} · ${i + 1}</em>
            <div class="row">${list
                .map(([id, name]) => `<button type="button" data-ct="${key}:${id}" title="${name}" aria-pressed="${state[key] === id}">${name.split(" (")[0]}</button>`)
                .join("")}</div>`,
        )
        .join("") +
    `<em>contrast · letters</em>
            <div class="row">${([["caps", "ALL CAPS"], ["words", "Capitalised Words"]] as const)
                .map(([id, name]) => `<button type="button" data-case="${id}" aria-pressed="${state.words === (id === "words")}">${name}</button>`)
                .join("")}</div>
            <em>contrast · font size in px (empty: fitted)</em>
            <div>${([["up", "Upload"], ["down", "Download"]] as const)
                .map(([id, name]) => `<label>${name} <input type="number" data-px-for="${id}" min="1" max="2000" step="1" value="${state[id] || ""}"></label>`)
                .join("")}</div>`;

function setupPanel(root: HTMLElement, state: Look, available: string[], apply: () => void) {
    const panel = document.createElement("div");
    panel.className = "ag-panel";
    if (sessionStorage.getItem("ag-panel") === "open") panel.classList.add("is-open");

    // an empty size field shows the size its line is fitted to
    const sizes = () => {
        for (const input of panel.querySelectorAll<HTMLInputElement>("[data-px-for]")) {
            const line = root.querySelector<HTMLElement>(`.ct-${input.dataset.pxFor}`);
            const k = Number(line?.closest<HTMLElement>(".ag-comp")?.dataset.k);
            if (line && k) input.placeholder = String(Math.round(parseFloat(line.style.fontSize) * k) || "");
        }
    };

    const render = () => {
        // typing a size: leave the field (and the caret in it) alone
        if (document.activeElement instanceof HTMLElement && panel.contains(document.activeElement) && document.activeElement.matches("[data-px-for]")) return sizes();
        const open = panel.classList.contains("is-open");
        const meta = COMPS.find((c) => c.id === state.comp)!;
        panel.innerHTML = `
            <strong data-toggle>Angel ${open ? "▾" : "▸"} <span>${meta.name} · ${state.type} · ${state.accent}</span></strong>
            ${SETS.map(
                ([set, label]) => `<em>composition · ${label}</em>
            <div class="row">${COMPS.filter((c) => c.set === set && available.includes(c.id))
                .map((c) => `<button type="button" data-comp="${c.id}" title="after ${c.ref}" aria-pressed="${c.id === state.comp}">${c.name}</button>`)
                .join("")}</div>`,
            ).join("")}
            ${state.comp === "contrast" ? ctRows(state) : ""}
            <em>${state.comp === "contrast" ? "“Contrast” font" : "headline font"}</em>
            <select data-type>${TYPES.map(([id, label]) => `<option value="${id}" ${id === state.type ? "selected" : ""}>${label}</option>`).join("")}</select>
            <em>“Download My Soul” font</em>
            <select data-lower>${LOWER.map(([id, label]) => `<option value="${id}" ${id === state.lower ? "selected" : ""}>${label}</option>`).join("")}</select>
            <em>accent</em>
            <div class="row">${ACCENTS.map(
                ([id, c]) => `<button type="button" class="swatch" data-accent="${id}" title="${id}" style="--c:${c}" aria-pressed="${id === state.accent}"></button>`,
            ).join("")}</div>
            <em>switches</em>
            <div>${FLAGS.map(([id, label]) => `<label><input type="checkbox" data-flag="${id}" ${state.flags.has(id) ? "checked" : ""}> ${label}</label>`).join("")}</div>
            <small>←/→ composition · shift ←/→ ${state.comp === "contrast" ? "“Contrast” font" : "font"} · G overview${state.comp === "contrast" ? " · 1–4 contrast switches" : ""} · the URL keeps the set (/designs?a=…) · this one is after ${meta.ref}</small>`;
        sizes();
    };

    panel.addEventListener("click", (e) => {
        const t = e.target as HTMLElement;
        if (t.closest("[data-toggle]")) {
            panel.classList.toggle("is-open");
            sessionStorage.setItem("ag-panel", panel.classList.contains("is-open") ? "open" : "closed");
            render();
        } else if (t.dataset.comp) {
            state.comp = t.dataset.comp as CompId;
            apply();
        } else if (t.dataset.ct) {
            const [key, id] = t.dataset.ct.split(":") as ["top" | "bot" | "txtUp" | "txtDown", string];
            state[key] = id;
            apply();
        } else if (t.dataset.case) {
            state.words = t.dataset.case === "words";
            apply();
        } else if (t.dataset.accent) {
            state.accent = t.dataset.accent;
            apply();
        }
    });
    panel.addEventListener("input", (e) => {
        const t = e.target as HTMLInputElement;
        if (!t.matches("[data-px-for]")) return;
        const line = t.dataset.pxFor as "up" | "down";
        // the arrows start an empty field at its minimum (they send no inputType, typing does): start from the fitted size
        if (!state[line] && t.value === t.min && !(e as InputEvent).inputType) t.value = t.placeholder;
        state[line] = lineSize(t.value);
        apply();
    });
    panel.addEventListener("change", (e) => {
        const t = e.target as HTMLInputElement | HTMLSelectElement;
        if (t.matches("[data-px-for]")) return; // already applied while typing
        if (t.matches("[data-type]")) state.type = t.value;
        else if (t.matches("[data-lower]")) state.lower = t.value;
        else if (t instanceof HTMLInputElement && t.dataset.flag) {
            if (t.checked) state.flags.add(t.dataset.flag);
            else state.flags.delete(t.dataset.flag);
        }
        apply();
    });
    document.body.append(panel);
    return { render, sizes };
}
