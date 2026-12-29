



import { setupFollow } from "./follow";
import { reducedMotion } from "./onView";

const SRC = {
    cut: "/images/angel/angel-cut.webp",
    hd: "/images/angel/angel-hd.webp",
    face: "/images/angel/face-distort-2x.webp",
};

const BOX = [0.24552, 0.26233, 0.51794, 0.24888];
const FACE = [0.36435, 0.1278, 0.28027, 0.36099];
const RATIO = 1116 / 892;

const images = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string) {
    let p = images.get(src);
    if (!p) {
        p = new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
        images.set(src, p);
    }
    return p;
}


export async function unitBitmap(width: number, flags: Set<string>, cut = true) {
    const [photo, face] = await Promise.all([loadImage(cut ? SRC.cut : SRC.hd), loadImage(SRC.face)]);
    const w = Math.round(width);
    const h = Math.round(width * RATIO);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d", { willReadFrequently: true })!;
    if (flags.has("flip")) {
        g.translate(w, 0);
        g.scale(-1, 1);
    }
    g.drawImage(photo, 0, 0, w, h);
    if (!flags.has("nobox")) {
        const [x, y, bw, bh] = BOX.map((f) => f * w);
        
        
        g.save();
        g.beginPath();
        g.rect(x, y, bw, bh);
        g.clip();
        g.globalCompositeOperation = "difference";
        g.fillStyle = "#fff";
        g.fillRect(x, y, bw, bh);
        g.globalCompositeOperation = "destination-in";
        g.drawImage(photo, 0, 0, w, h);
        g.restore();
    }
    if (!flags.has("noface")) {
        const [x, y, fw, fh] = FACE.map((f) => f * w);
        g.drawImage(face, x, y, fw, fh);
    }
    return canvas;
}






type Halftone = { pitch: number; angle: number; lo: number; hi: number; lift: number; gamma: number; min: number; color: string };

function drawHalftone(canvas: HTMLCanvasElement, source: HTMLCanvasElement, o: Halftone) {
    const w = source.width;
    const h = source.height;
    
    const soft = document.createElement("canvas");
    soft.width = w;
    soft.height = h;
    const sg = soft.getContext("2d", { willReadFrequently: true })!;
    sg.filter = `blur(${(o.pitch * 0.35).toFixed(1)}px)`;
    sg.drawImage(source, 0, 0);
    const data = sg.getImageData(0, 0, w, h).data;

    const k = 2; 
    canvas.width = w * k;
    canvas.height = h * k;
    const g = canvas.getContext("2d")!;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = o.color;
    g.beginPath();

    const a = (o.angle * Math.PI) / 180;
    const ux = Math.cos(a), uy = Math.sin(a); 
    const vx = -uy, vy = ux;
    const reach = Math.ceil(Math.hypot(w, h) / o.pitch);
    const cx = w / 2, cy = h / 2;
    for (let i = -reach; i <= reach; i++) {
        for (let j = -reach; j <= reach; j++) {
            const x = cx + (i * ux + j * vx) * o.pitch;
            const y = cy + (i * uy + j * vy) * o.pitch;
            if (x < 0 || y < 0 || x >= w || y >= h) continue;
            const p = ((y | 0) * w + (x | 0)) * 4;
            const alpha = data[p + 3] / 255;
            if (alpha < 0.35) continue;
            const lum = (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
            const lifted = Math.pow(Math.min(1, Math.max(0, (lum - o.lo) / (o.hi - o.lo))), o.lift);
            const dark = Math.max(o.min, Math.pow(1 - lifted, o.gamma)) * alpha;
            const r = (o.pitch / 2) * Math.sqrt(dark) * 1.22;
            if (r < 0.35) continue;
            g.moveTo(x + r, y);
            g.arc(x, y, r, 0, Math.PI * 2);
        }
    }
    g.fill();
}

export function setupSpecimen(root: HTMLElement, wanted: () => boolean) {
    const comp = root.querySelector<HTMLElement>('.ag-comp[data-comp="specimen"]');
    const canvas = comp?.querySelector<HTMLCanvasElement>(".sp-dots");
    const lens = comp?.querySelector<HTMLElement>(".sp-lens");
    if (!comp || !canvas || !lens) return { sync() {}, redraw() {} };

    let drawn: string | null = null; 
    const redraw = async () => {
        const flags = new Set((root.dataset.flags ?? "").split(" ").filter(Boolean));
        const key = ["nobox", "noface", "flip"].filter((f) => flags.has(f)).join();
        if (key === drawn) return;
        drawn = key;
        const bitmap = await unitBitmap(Number(canvas.dataset.w), flags);
        drawHalftone(canvas, bitmap, { pitch: 11, angle: 45, lo: 0.06, hi: 0.68, lift: 0.6, gamma: 1.4, min: 0.03, color: "#0c0d10" });
    };
    redraw();

    
    const home = { x: Number(lens.dataset.x), y: Number(lens.dataset.y) };
    const follow = setupFollow(
        root,
        "specimen",
        wanted,
        home,
        (t) => ({ x: home.x + 120 * Math.sin(t * 0.27), y: home.y + 150 * Math.sin(t * 0.19 + 0.8) }),
        (p) => {
            comp.style.setProperty("--lx", `${p.x.toFixed(1)}px`);
            comp.style.setProperty("--ly", `${p.y.toFixed(1)}px`);
        },
    );
    return { sync: follow.sync, redraw };
}



export function setupExploded(root: HTMLElement, wanted: () => boolean) {
    const comp = root.querySelector<HTMLElement>('.ag-comp[data-comp="exploded"]');
    if (!comp) return { sync() {}, redraw() {} };
    const home = { x: 960, y: 540 };
    const follow = setupFollow(
        root,
        "exploded",
        wanted,
        home,
        (t) => ({ x: 960 + 520 * Math.sin(t * 0.21), y: 540 + 220 * Math.sin(t * 0.13 + 1) }),
        (p) => {
            comp.style.setProperty("--pry", `${(((p.x - 960) / 960) * 11).toFixed(2)}deg`);
            comp.style.setProperty("--prx", `${(((540 - p.y) / 540) * 6).toFixed(2)}deg`);
        },
    );
    return { sync: follow.sync, redraw() {} };
}





type Pt = { x: number; y: number; z: number; v: number };

export function setupScan(root: HTMLElement, wanted: () => boolean) {
    const comp = root.querySelector<HTMLElement>('.ag-comp[data-comp="scan"]');
    const canvas = comp?.querySelector<HTMLCanvasElement>(".sc-cloud");
    const count = comp?.querySelector<HTMLElement>(".sc-count b");
    const bar = comp?.querySelector<HTMLElement>(".sc-bar i");
    const stage = comp?.querySelector<HTMLElement>(".ag-stage");
    if (!comp || !canvas || !count || !bar || !stage) return { sync() {}, redraw() {} };

    const W = Number(canvas.dataset.w);
    const H = Number(canvas.dataset.h);
    const K = 1.5; 
    canvas.width = W * K;
    canvas.height = H * K;
    const g = canvas.getContext("2d")!;
    const UNIT_W = 720;
    let pts: Pt[] = [];
    let top = 0;
    let bottom = 0;

    let drawn: string | null = null;
    const redraw = async () => {
        const flags = new Set((root.dataset.flags ?? "").split(" ").filter(Boolean));
        const key = ["nobox", "noface", "flip"].filter((f) => flags.has(f)).join();
        if (key === drawn) return;
        drawn = key;
        const bmp = await unitBitmap(UNIT_W, flags);
        const data = bmp.getContext("2d")!.getImageData(0, 0, bmp.width, bmp.height).data;
        const step = 4;
        const cx = bmp.width / 2;
        const cy = bmp.height / 2;
        pts = [];
        for (let y = 0; y < bmp.height; y += step) {
            for (let x = 0; x < bmp.width; x += step) {
                const p = (y * bmp.width + x) * 4;
                if (data[p + 3] < 140) continue;
                const v = (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
                const xn = (x - cx) / cx;
                
                const z = (v - 0.4) * 95 + Math.sqrt(Math.max(0, 1 - xn * xn)) * 150 - 70;
                pts.push({ x: x - cx, y: y - cy, z, v });
            }
        }
        top = -cy;
        bottom = cy;
        if (!running) frame(performance.now(), true);
    };

    
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    comp.addEventListener("pointermove", (e) => {
        const box = stage.getBoundingClientRect();
        look.tx = ((e.clientX - box.left) / box.width - 0.5) * 2;
        look.ty = ((e.clientY - box.top) / box.height - 0.5) * 2;
    });
    comp.addEventListener("pointerleave", () => {
        look.tx = 0;
        look.ty = 0;
    });

    const CYCLE = 7.5; 
    const ink = "231,231,228";
    const shades = Array.from({ length: 8 }, (_, i) => {
        const v = Math.round(70 + (i / 7) * 185);
        return `rgb(${v},${v},${Math.min(255, v + 6)})`;
    });
    const buckets: number[][] = shades.map(() => []);

    const frame = (now: number, still = false) => {
        const t = still ? 3.4 : now / 1000;
        const phase = t % CYCLE;
        const sweep = Math.min(1, phase / 4.6);
        const p = still ? 0.72 : 1 - Math.pow(1 - sweep, 2.2);
        const fade = phase > 6.8 ? 1 - (phase - 6.8) / 0.7 : 1;
        look.x += (look.tx - look.x) * 0.06;
        look.y += (look.ty - look.y) * 0.06;
        const yaw = ((still ? 9 : Math.sin(t * 0.23) * 24) + look.x * 30) * (Math.PI / 180);
        const pitch = (-7 + look.y * 8) * (Math.PI / 180);
        const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        const F = 1500;
        const ox = W / 2;
        const oy = H / 2 + 48;
        const proj = (x: number, y: number, z: number) => {
            const x1 = x * cyw + z * syw;
            const z1 = -x * syw + z * cyw;
            const y2 = y * cp - z1 * sp;
            const z2 = y * sp + z1 * cp;
            const s = F / (F - z2);
            return [ox + x1 * s, oy + y2 * s, s] as const;
        };
        const scanY = top + p * (bottom - top);

        g.setTransform(K, 0, 0, K, 0, 0);
        g.clearRect(0, 0, W, H);

        
        g.strokeStyle = `rgba(${ink},0.09)`;
        g.lineWidth = 1;
        g.beginPath();
        const fy = bottom + 30;
        for (let i = -8; i <= 8; i++) {
            const a = proj(i * 80, fy, -640);
            const b = proj(i * 80, fy, 640);
            g.moveTo(a[0], a[1]);
            g.lineTo(b[0], b[1]);
            const c = proj(-640, fy, i * 80);
            const d = proj(640, fy, i * 80);
            g.moveTo(c[0], c[1]);
            g.lineTo(d[0], d[1]);
        }
        g.stroke();

        
        for (const b of buckets) b.length = 0;
        const orange: number[] = [];
        const ghost: number[] = [];
        for (const q of pts) {
            const [sx, sy, s] = proj(q.x, q.y, q.z);
            const d = q.y - scanY;
            if (Math.abs(d) < 5) orange.push(sx, sy, s);
            else if (d > 0) ghost.push(sx, sy, s);
            else buckets[Math.min(7, (q.v * 8) | 0)].push(sx, sy, s);
        }
        const dots = (list: number[], size: number) => {
            for (let i = 0; i < list.length; i += 3) {
                const r = size * list[i + 2];
                g.rect(list[i] - r / 2, list[i + 1] - r / 2, r, r);
            }
        };
        g.globalAlpha = 0.13 * fade;
        g.fillStyle = `rgb(${ink})`;
        g.beginPath();
        dots(ghost, 1.6);
        g.fill();
        g.globalAlpha = fade;
        buckets.forEach((list, i) => {
            g.fillStyle = shades[i];
            g.beginPath();
            dots(list, 2.1);
            g.fill();
        });

        
        const ac = getComputedStyle(comp).getPropertyValue("--ac").trim() || "#ff5a1f";
        const plane = [proj(-410, scanY, -230), proj(410, scanY, -230), proj(410, scanY, 230), proj(-410, scanY, 230)];
        g.globalAlpha = fade * (p < 1 ? 1 : 0.35);
        g.fillStyle = ac;
        g.beginPath();
        dots(orange, 3.2);
        g.fill();
        g.globalAlpha = fade * (p < 1 ? 0.07 : 0.03);
        g.beginPath();
        plane.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fill();
        g.globalAlpha = fade * (p < 1 ? 0.85 : 0.25);
        g.strokeStyle = ac;
        g.lineWidth = 1.4;
        g.stroke();

        g.globalAlpha = 1;
        g.strokeStyle = `rgba(${ink},0.22)`;
        g.lineWidth = 1;
        const bx = [-390, 390];
        const by = [top - 10, bottom + 30];
        const bz = [-220, 220];
        const corner = (i: number) => proj(bx[i & 1], by[(i >> 1) & 1], bz[(i >> 2) & 1]);
        g.beginPath();
        for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
            const A = corner(a);
            const B = corner(b);
            g.moveTo(A[0], A[1]);
            g.lineTo(B[0], B[1]);
        }
        g.stroke();
        g.fillStyle = `rgba(${ink},0.7)`;
        for (let i = 0; i < 8; i++) {
            const [x, y] = corner(i);
            g.fillRect(x - 3, y - 3, 6, 6);
        }

        count.textContent = String(Math.round(p * 100)).padStart(3, "0");
        count.parentElement!.style.fontVariationSettings = `"ROND" ${Math.round(p * 100)}`;
        bar.style.width = `${(p * 100).toFixed(1)}%`;
    };

    let running = false;
    let raf = 0;
    const loop = (now: number) => {
        if (!running) return;
        frame(now);
        raf = requestAnimationFrame(loop);
    };
    redraw();
    return {
        sync() {
            const on = wanted() && !reducedMotion();
            if (on === running) return;
            running = on;
            cancelAnimationFrame(raf);
            if (on) raf = requestAnimationFrame(loop);
            else if (pts.length) frame(performance.now(), true);
        },
        redraw,
    };
}




export function setupPass(root: HTMLElement, wanted: () => boolean) {
    const comp = root.querySelector<HTMLElement>('.ag-comp[data-comp="pass"]');
    if (!comp) return { sync() {}, redraw() {} };
    const home = { x: 960, y: 560 };
    const follow = setupFollow(
        root,
        "pass",
        wanted,
        home,
        (t) => ({ x: 960 + 420 * Math.sin(t * 0.7), y: 560 + 160 * Math.sin(t * 0.43 + 0.6) }),
        (p) => {
            const dx = Math.max(-1, Math.min(1, (p.x - 960) / 700));
            const dy = Math.max(-1, Math.min(1, (p.y - 560) / 480));
            comp.style.setProperty("--ry", `${(dx * 16).toFixed(2)}deg`);
            comp.style.setProperty("--rx", `${(-dy * 9).toFixed(2)}deg`);
            comp.style.setProperty("--fx", `${(50 - dx * 45).toFixed(1)}%`);
            comp.style.setProperty("--fy", `${(50 - dy * 45).toFixed(1)}%`);
        },
    );
    return { sync: follow.sync, redraw() {} };
}





const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const STEPS = [48, 32, 24, 16, 12, 8, 6, 4, 3, 2];

export function setupResolve(root: HTMLElement, wanted: () => boolean) {
    const comp = root.querySelector<HTMLElement>('.ag-comp[data-comp="resolve"]');
    const canvas = comp?.querySelector<HTMLCanvasElement>(".rs-pixels");
    const readout = comp?.querySelector<HTMLElement>(".rs-res b");
    const blocks = comp ? [...comp.querySelectorAll<HTMLElement>(".rs-steps i")] : [];
    if (!comp || !canvas || !readout) return { sync() {}, redraw() {} };
    const W = Number(canvas.dataset.w);
    const H = Number(canvas.dataset.h);
    const unit = canvas.dataset.unit!.split(",").map(Number); 
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext("2d")!;
    let levels: HTMLCanvasElement[] = [];

    const dither = (lum: Float32Array, P: number) => {
        const w = Math.ceil(W / P);
        const h = Math.ceil(H / P);
        
        const sum = new Float32Array(w * h);
        const n = new Float32Array(w * h);
        for (let y = 0; y < H; y++) {
            const row = ((y / P) | 0) * w;
            for (let x = 0; x < W; x++) {
                const i = row + ((x / P) | 0);
                sum[i] += lum[y * W + x];
                n[i]++;
            }
        }
        const small = document.createElement("canvas");
        small.width = w;
        small.height = h;
        const sg = small.getContext("2d")!;
        const img = sg.createImageData(w, h);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                const on = sum[i] / n[i] > BAYER[(y & 3) * 4 + (x & 3)];
                const p = i * 4;
                img.data[p] = on ? 231 : 12;
                img.data[p + 1] = on ? 231 : 13;
                img.data[p + 2] = on ? 228 : 16;
                img.data[p + 3] = 255;
            }
        }
        sg.putImageData(img, 0, 0);
        return small;
    };

    let drawn: string | null = null;
    const redraw = async () => {
        const flags = new Set((root.dataset.flags ?? "").split(" ").filter(Boolean));
        const key = ["nobox", "noface", "flip"].filter((f) => flags.has(f)).join();
        if (key === drawn) return;
        drawn = key;
        const bmp = await unitBitmap(unit[2], flags);
        const scene = document.createElement("canvas");
        scene.width = W;
        scene.height = H;
        const sg = scene.getContext("2d", { willReadFrequently: true })!;
        sg.drawImage(bmp, unit[0], unit[1]);
        const data = sg.getImageData(0, 0, W, H).data;
        const lum = new Float32Array(W * H);
        for (let i = 0; i < W * H; i++) {
            const p = i * 4;
            const l = ((0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255) * (data[p + 3] / 255);
            
            lum[i] = Math.pow(Math.min(1, Math.max(0, (l - 0.04) / 0.62)), 0.75);
        }
        levels = STEPS.map((P) => dither(lum, P));
        if (wanted()) play();
        else show(STEPS.length - 1, 1);
    };

    
    const show = (i: number, f: number) => {
        if (!levels.length) return;
        g.imageSmoothingEnabled = false;
        const prev = levels[Math.max(0, i - 1)];
        g.drawImage(prev, 0, 0, prev.width * STEPS[Math.max(0, i - 1)], prev.height * STEPS[Math.max(0, i - 1)]);
        const y = Math.round(H * f);
        if (y > 0) {
            g.save();
            g.beginPath();
            g.rect(0, 0, W, y);
            g.clip();
            g.drawImage(levels[i], 0, 0, levels[i].width * STEPS[i], levels[i].height * STEPS[i]);
            g.restore();
        }
        if (f < 1) {
            g.fillStyle = "#ff5a1f";
            g.fillRect(0, y - 1, W, 3);
        }
        readout.textContent = `1:${STEPS[f < 1 ? Math.max(0, i - 1) : i]}`;
        blocks.forEach((b, k) => b.classList.toggle("is-on", k < i || (k === i && f >= 1)));
    };

    let raf = 0;
    let playing = false;
    const play = () => {
        if (!levels.length || reducedMotion()) return;
        cancelAnimationFrame(raf);
        playing = true;
        const t0 = performance.now();
        const STEP = 260; 
        const tick = (now: number) => {
            const t = Math.max(0, now - t0) / STEP; 
            const i = Math.min(STEPS.length - 1, Math.floor(t));
            const f = Math.min(1, t - i);
            show(i, i === STEPS.length - 1 && t >= STEPS.length ? 1 : f);
            if (t < STEPS.length) raf = requestAnimationFrame(tick);
            else playing = false;
        };
        raf = requestAnimationFrame(tick);
    };
    canvas.parentElement?.addEventListener("pointerenter", () => {
        if (wanted() && !playing) play();
    });

    let on = false;
    let played = false;
    redraw();
    return {
        sync() {
            const now = wanted();
            if (root.dataset.comp !== "resolve") played = false;
            if (now && !on && !played) {
                played = true; 
                play();
            }
            if (!now) {
                cancelAnimationFrame(raf);
                playing = false;
                show(STEPS.length - 1, 1);
            }
            on = now;
        },
        redraw,
    };
}
