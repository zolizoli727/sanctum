// EXPERIMENTAL design variants for Layer 02, to compare ideas side by side. Each variant is a word in the `data-v`
// attribute of the page's `.l02` element; layer02.css shows a variant's pieces only while its word is there. The words
// come from the URL (`/?v=grain,invert`), so a combination can be shared or bookmarked. In `npm run dev` a
// small panel in the bottom-right corner switches them on and off (it rewrites the URL as you click).
// Home Icarus (Angel.astro) uses a fixed set and has no panel. The archive page on /designs still reads `?v=`
// and shows the panel. With no `?v=` on /designs nothing changes: the page looks exactly like the plain version.

const HOME_ICARUS = ["bigtype", "ringtext", "rose", "orbit", "bigside"];

const VARIANTS: Record<string, string> = {
    grain: "film grain over the page",
    invert: "a box that inverts the engraving (over the back)",
    "invert-tall": "a tall narrow invert strip through the echoes and torso",
    "invert-band": "an invert band across the whole frame",
    "invert-big": "a big invert box over the head and arm, out of the panel",
    tint: "an echo-blue box multiplied over the hip",
    dots: "an offset halftone box",
    frame: "an empty node-cornered frame",
    slice: "strips of the figure cut and shifted",
    ticks: "ruler ticks on the frame's sides",
    bigtype: "a giant pale ICARUS behind the figure",
    bigline: "the giant ICARUS as an outline",
    bigtop: "the giant ICARUS moved up, behind the echoes",
    bigside: "the giant ICARUS turned vertical, on the left",
    orbit: "a tilted ring around Icarus (behind and in front)",
    sparkles: "concave 4-point stars, one huge and cut by the frame",
    lines: "long hairlines across the frame with tiny numbers",
    bars: "white strips laid over the figure",
    spill: "square pixels scattering out of the dotted panel",
    focus: "viewfinder corners around the dotted panel",
    bloom: "the echoes glow",
    "dither-halo": "an ordered-dither (Bayer) pixel halo around the figure",
    "dither-sky": "night coming down from the top, dithered into pixels",
    "dither-echo": "the echoes as 1-bit dithered pixel ghosts",
    halftone: "a halftone dot gradient from the top-right corner",
    rider: "a sparkle riding the orbit (needs orbit)",
    orbit2: "a second dashed ring around the echoes",
    ringtext: "a line of small text running around the orbit",
    maze: "Daedalus' labyrinth, faint, fading toward the figure",
    stars: "two hairline constellations in the sky",
    rose: "gothic rose window behind the figure",
};

const PRESETS: Record<string, string[]> = {
    plain: [],
    "E big lens": ["grain", "bigtype", "invert-big"],
    "F band": ["grain", "bigtype", "invert-band"],
    "G tall": ["grain", "bigtop", "invert-tall"],
    "H orbit": ["grain", "bigtype", "orbit", "sparkles"],
    "K orbit+halo": ["grain", "bigtype", "orbit", "sparkles", "rider", "dither-halo"],
    "L orbit+sky": ["grain", "bigtype", "orbit", "orbit2", "sparkles", "rider", "dither-sky"],
    "M ghosts": ["grain", "bigtype", "orbit", "rider", "dither-echo", "stars"],
    "N labyrinth": ["grain", "bigtype", "orbit", "sparkles", "maze"],
    "O halftone": ["grain", "bigtype", "orbit", "halftone", "ringtext"],
    "P orbit+lines": ["grain", "bigtype", "orbit", "sparkles", "rider", "lines", "dither-halo"],
    "I signal": ["grain", "bigline", "lines", "bars", "bloom"],
    "J specimen": ["grain", "bigside", "spill", "focus", "invert"],
};

import { renderDitherFields, setEchoDither } from "./layer02Dither";

export function setupLayer02Variants() {
    const root = document.querySelector<HTMLElement>("#layer-02 .l02");
    if (!root) return;
    const sanctumPlace = root.classList.contains("is-sanctum");

    const read = () =>
        (new URLSearchParams(location.search).get("v") ?? "")
            .split(",")
            .map((w) => w.trim())
            .filter((w) => w in VARIANTS);
    renderDitherFields(root);
    const apply = (words: string[], writeUrl = true) => {
        root.dataset.v = words.join(" ");
        setEchoDither(root, words.includes("dither-echo"));
        if (!writeUrl) return;
        const url = new URL(location.href);
        if (words.length > 0) url.searchParams.set("v", words.join(","));
        else url.searchParams.delete("v");
        history.replaceState(history.state, "", url);
    };

    if (sanctumPlace) {
        apply(HOME_ICARUS, false);
        return;
    }

    apply(read());

    if (!import.meta.env.DEV) return;

    // ---- the dev panel (archive only) ----
    const panel = document.createElement("div");
    panel.className = "l02-variant-panel";
    const active = () => new Set((root.dataset.v ?? "").split(" ").filter(Boolean));
    const render = () => {
        const on = active();
        panel.innerHTML = `
            <strong data-toggle>Icarus variants ${panel.classList.contains("is-open") ? "▾" : "▸"} <span>${[...on].join(", ") || "plain"}</span></strong>
            <div class="presets">${Object.keys(PRESETS)
                .map((p) => `<button type="button" data-preset="${p}">${p}</button>`)
                .join("")}</div>
            ${Object.entries(VARIANTS)
                .map(([w, label]) => `<label title="${label}"><input type="checkbox" data-word="${w}" ${on.has(w) ? "checked" : ""}> ${w}</label>`)
                .join("")}
            <small>changes apply on the next scroll-in (reload to replay)</small>`;
    };
    panel.addEventListener("click", (e) => {
        const target = e.target as HTMLElement;
        if (target.closest("[data-toggle]")) {
            panel.classList.toggle("is-open"); // folded by default, so it does not cover the artwork
            render();
            return;
        }
        const preset = target.dataset.preset;
        if (preset) {
            apply(PRESETS[preset]);
            render();
            return;
        }
        const word = target.dataset.word;
        if (word) {
            const on = active();
            if (on.has(word)) on.delete(word);
            else on.add(word);
            apply([...on]);
            render();
        }
    });
    render();
    document.body.append(panel);
}
