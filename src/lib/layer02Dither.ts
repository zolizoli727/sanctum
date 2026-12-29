






const W = 2560;
const H = 1440;



const BAYER8 = [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9,
    41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];
const bayer = (x: number, y: number) => (BAYER8[(y & 7) * 8 + (x & 7)] + 0.5) / 64;

type Field = { mode: "bayer" | "halftone"; cell: number; color: string; f: (x: number, y: number) => number };

const FIELDS: Record<string, Field> = {
    
    halo: {
        mode: "bayer",
        cell: 8,
        color: "rgba(28, 46, 104, 0.4)",
        f: (x, y) => 0.34 * Math.exp(-((Math.hypot(x - 1279, (y - 740) * 1.25) / 680) ** 2)),
    },
    
    sky: {
        mode: "bayer",
        cell: 8,
        color: "rgba(14, 20, 44, 0.55)",
        f: (_x, y) => 0.45 * Math.max(0, 1 - y / 620) ** 1.8,
    },
    
    halftone: {
        mode: "halftone",
        cell: 18,
        color: "rgba(10, 14, 30, 0.7)",
        f: (x, y) => Math.max(0, 1 - Math.hypot(x - 2511, y - 49) / 1150) ** 1.5,
    },
};

export function renderDitherFields(page: HTMLElement) {
    page.querySelectorAll<HTMLCanvasElement>("canvas[data-field]").forEach((canvas) => {
        const field = FIELDS[canvas.dataset.field ?? ""];
        if (!field) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        if (field.mode === "bayer") {
            
            const cols = Math.round(W / field.cell);
            const rows = Math.round(H / field.cell);
            canvas.width = cols;
            canvas.height = rows;
            ctx.fillStyle = field.color;
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    if (field.f((x + 0.5) * field.cell, (y + 0.5) * field.cell) > bayer(x, y)) ctx.fillRect(x, y, 1, 1);
                }
            }
        } else {
            
            const scale = 0.5;
            canvas.width = W * scale;
            canvas.height = H * scale;
            ctx.scale(scale, scale);
            ctx.fillStyle = field.color;
            for (let y = field.cell / 2; y < H; y += field.cell) {
                for (let x = field.cell / 2; x < W; x += field.cell) {
                    const r = (field.cell / 2) * Math.sqrt(field.f(x, y)) * 0.95;
                    if (r < 0.8) continue;
                    ctx.beginPath();
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    });
}


const originals = new WeakMap<HTMLImageElement, string>();
const dithered = new Map<string, Promise<string>>();

async function ditherImage(src: string): Promise<string> {
    const image = new Image();
    image.src = src;
    await image.decode();
    const step = 3; 
    const w = Math.round(image.naturalWidth / step);
    const h = Math.round(image.naturalHeight / step);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0, w, h);
    const pixels = ctx.getImageData(0, 0, w, h);
    const d = pixels.data;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const alpha = d[i + 3] / 255;
            const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
            
            d[i + 3] = alpha * (0.4 + 0.5 * lum) > bayer(x, y) ? 255 : 0;
        }
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas.toDataURL();
}

export function setEchoDither(page: HTMLElement, on: boolean) {
    page.querySelectorAll<HTMLImageElement>(".l02-echo").forEach((img) => {
        if (!originals.has(img)) originals.set(img, img.currentSrc || img.src);
        const src = originals.get(img)!;
        img.dataset.dither = on ? "on" : "off";
        if (!on) {
            img.classList.remove("is-dithered");
            if (img.src !== src) img.src = src;
            return;
        }
        if (!dithered.has(src)) dithered.set(src, ditherImage(src));
        void dithered.get(src)!.then((url) => {
            if (img.dataset.dither !== "on") return; 
            img.src = url;
            img.classList.add("is-dithered");
        });
    });
}
