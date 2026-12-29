



export type Ground = "light" | "dark";


export const SETS = [
    ["custom", "Custom"],
    ["angel", "Angel"],
    ["tech", "Techwear"],
] as const;
export type SetId = (typeof SETS)[number][0];


export const COMPS = [
    { id: "727", name: "727", ref: "the user's own mix of the others", ground: "dark", set: "custom" },
    { id: "contrast", name: "Contrast", ref: "727's top half over the hero's bottom half", ground: "light", set: "custom" },
    { id: "original", name: "Original", ref: "angel.psd", ground: "dark", set: "angel" },
    { id: "orbit", name: "Orbit", ref: "idea 15", ground: "light", set: "angel" },
    { id: "sanctum", name: "Sanctum", ref: "idea 18", ground: "dark", set: "angel" },
    { id: "halo", name: "Halo", ref: "idea 16", ground: "dark", set: "angel" },
    { id: "knockout", name: "Knockout", ref: "idea 22", ground: "light", set: "angel" },
    { id: "interlock", name: "Interlock", ref: "idea 21 + 1", ground: "light", set: "angel" },
    { id: "lens", name: "Lens", ref: "idea 12", ground: "dark", set: "angel" },
    { id: "floor", name: "Floor", ref: "idea 3", ground: "light", set: "angel" },
    { id: "shards", name: "Shards", ref: "idea 9", ground: "dark", set: "angel" },
    { id: "illusion", name: "Illusion", ref: "idea 8", ground: "light", set: "angel" },
    { id: "interface", name: "Interface", ref: "idea 13 + 6", ground: "dark", set: "angel" },
    { id: "rapture", name: "Rapture", ref: "radial light", ground: "dark", set: "angel" },
    { id: "reeded", name: "Reeded", ref: "fluted glass", ground: "light", set: "angel" },
    { id: "mirror", name: "Mirror", ref: "split screen", ground: "dark", set: "angel" },
    { id: "marquee", name: "Marquee", ref: "type wall", ground: "dark", set: "angel" },
    { id: "eclipse", name: "Eclipse", ref: "corona", ground: "dark", set: "angel" },
    { id: "swiss", name: "Swiss", ref: "typographic grid", ground: "light", set: "angel" },
    { id: "weight", name: "Weight", ref: "variable font", ground: "dark", set: "angel" },
    { id: "mecha", name: "Mecha", ref: "RX-09 (design-refs 14)", ground: "light", set: "tech" },
    { id: "barcode", name: "Barcode", ref: "Code 39 + a scanner", ground: "light", set: "tech" },
    { id: "specimen", name: "Specimen", ref: "WOW Marathon orchid (design-refs 10)", ground: "light", set: "tech" },
    { id: "exploded", name: "Exploded", ref: "exploded technical drawing", ground: "light", set: "tech" },
    { id: "scan", name: "Scan", ref: "lidar point cloud", ground: "dark", set: "tech" },
    { id: "contour", name: "Contour", ref: "topographic map", ground: "light", set: "tech" },
    { id: "pass", name: "Pass", ref: "access card + lanyard (design-refs 17)", ground: "dark", set: "tech" },
    { id: "resolve", name: "Resolve", ref: "interlaced 1-bit load", ground: "light", set: "tech" },
    { id: "inverse", name: "Inverse", ref: "By Maximus (design-refs 12) + the hero's boxes", ground: "light", set: "tech" },
] as const satisfies readonly { id: string; name: string; ref: string; ground: Ground; set: SetId }[];

export type CompId = (typeof COMPS)[number]["id"];
export const DEFAULT_COMP: CompId = "contrast";


export const TYPES = [
    ["native", "native (each composition's own)"],
    ["condens", "Condens · Pian45"],
    ["pirata", "Pirata One"],
    ["maguntia", "Unifraktur Maguntia"],
    ["cook", "Unifraktur Cook"],
    ["texturina", "Texturina"],
    ["jacquard", "Jacquard 24 (pixel blackletter)"],
    ["jacquarda", "Jacquarda Bastarda 9 (pixel)"],
    ["cinzel", "Cinzel"],
    ["instrument", "Instrument Serif italic"],
    ["bodoni", "Bodoni Moda italic"],
    ["anton", "Anton"],
    ["tektur", "Tektur"],
    ["unbounded", "Unbounded"],
    ["xanmono", "Xanmono"],
    ["nexus", "Nexus · Pian45"],
    ["onestep", "One Step · Pian45"],
    ["vatora", "Vatora · licence?"],
    ["createfuture", "Create Future · personal use"],
    ["elons", "Elons · licence?"],
    ["heroic", "Heroic · licence?"],
    ["doto", "Doto (dot matrix)"],
    ["vt323", "VT323 (pixel)"],
    ["sublimation", "Sublimation · Pian45"],
    ["dreamera", "Dreamera · Pian45"],
] as const;


export const LOWER = [
    ["low-hunting", "Hunting Fishing"],
    ["low-urban", "Urban Block"],
    ["low-spirit", "Black Spirit"],
    ["low-chunky", "Chunky Stacked"],
    ["low-onestep", "One Step"],
    ["low-nexus", "Nexus"],
    ["low-createfuture", "Create Future · personal use"],
] as const;

export const ACCENTS = [
    ["native", "conic-gradient(#000 0 25%, #fff 0 50%, #000 0 75%, #fff 0)"],
    ["mono", "#777"],
    ["silver", "#c6c6cb"],
    ["graphite", "#55565c"],
    ["ice", "#9cc3ff"],
    ["lime", "#c8f04a"],
    ["red", "#ff3b2a"],
    ["orange", "#ff6a1a"],
    ["violet", "#8f7dff"],
    ["gold", "#d8b46a"],
] as const;


export const CT_TOP = [
    ["top-plain", "plain (light + stars)"],
    ["top-arch", "arch (the angel's window)"],
    ["top-horizon", "horizon (eclipse + dial)"],
    ["top-rapture", "rapture (rays)"],
    ["top-planet", "rapture + orbit's planet"],
    ["top-nave", "nave (arches in perspective)"],
    ["top-rose", "rose window"],
    ["top-orbit", "orbit (planet + rings)"],
] as const;
export const CT_BOT = [
    ["bot-hero", "hero (boxes + traces)"],
    ["bot-floor", "floor (grid in perspective)"],
    ["bot-bus", "bus (ribbon cables)"],
    ["bot-scope", "scope (magnifier)"],
    ["bot-stack", "stack (isometric layers)"],
    ["bot-slabs", "slabs (long dithered shadows)"],
    ["bot-angel", "slabs + angel (behind the left slab)"],
] as const;
export const CT_TXT = [
    ["txt-base", "base (hollow / filled)"],
    ["txt-bloom", "bloom / misprint"],
    ["txt-extrude", "extrude"],
    ["txt-reflect", "reflect across the cut"],
    ["txt-tilt", "tilt (perspective)"],
    ["txt-slice", "slice"],
    ["txt-chrome", "chrome / halftone"],
    ["txt-frost", "frosted glass"],
] as const;


export const FLAGS = [
    ["grid", "overview (all at once)"],
    ["nobox", "no Difference box"],
    ["noface", "no glitched face"],
    ["neg", "negative"],
    ["chrome", "chrome angel"],
    ["mono", "grey angel"],
    ["flip", "flip the angel"],
    ["nograin", "no grain"],
    ["still", "hold still"],
    ["boxes", "Swiss boxes (727)"],
    ["notext", "no titles (Contrast)"],
    ["noblocks", "no floor rectangles (Contrast)"],
] as const;


export const DEFAULT_LOOK = "contrast,graphite,low-createfuture,top-rapture,bot-floor,up-extrude,down-bloom,words,up-155,down-85,notext";


export type Look = { comp: CompId; type: string; accent: string; lower: string; flags: Set<string>; top: string; bot: string; txtUp: string; txtDown: string; words: boolean; up: number; down: number };


export const lineSize = (v: string) => Math.min(2000, Math.max(0, Math.round(Number(v)) || 0));


export function parseLook(words: string): Look {
    const has = (list: readonly (readonly [string, ...unknown[]])[], id: string) => list.some(([x]) => x === id);
    const look: Look = { comp: DEFAULT_COMP, type: "native", accent: "native", lower: LOWER[0][0], flags: new Set(), top: CT_TOP[0][0], bot: CT_BOT[0][0], txtUp: CT_TXT[0][0], txtDown: CT_TXT[0][0], words: false, up: 0, down: 0 };
    for (const word of words.split(",").map((w) => w.trim())) {
        if (COMPS.some((c) => c.id === word)) look.comp = word as CompId;
        else if (has(TYPES, word)) look.type = word;
        else if (has(ACCENTS, word)) look.accent = word;
        else if (has(FLAGS, word)) look.flags.add(word);
        else if (has(LOWER, word)) look.lower = word;
        else if (has(CT_TOP, word)) look.top = word;
        else if (has(CT_BOT, word)) look.bot = word;
        else if (has(CT_TXT, word)) look.txtUp = look.txtDown = word;
        else if (word === "words") look.words = true;
        else {
            
            const [, line, value] = word.match(/^(up|down)-(\w+)$/) ?? [];
            if (/^\d+$/.test(value ?? "")) look[line as "up" | "down"] = lineSize(value);
            else if (has(CT_TXT, `txt-${value}`)) look[line === "up" ? "txtUp" : "txtDown"] = `txt-${value}`;
        }
    }
    return look;
}
