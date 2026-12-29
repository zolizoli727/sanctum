



export function onView(page: HTMLElement, enter: () => void, leave: () => void, ratio = 0.4) {
    let inView = false;
    const observer = new IntersectionObserver(
        (entries) => {
            const entry = entries[entries.length - 1];
            if (entry.intersectionRatio < 0.02) {
                if (inView) leave();
                inView = false;
            } else if (entry.intersectionRatio >= ratio && !inView) {
                inView = true;
                enter();
            }
        },
        { threshold: [0, 0.02, ratio] },
    );
    observer.observe(page);
}


export function playOnce(page: HTMLElement, build: gsap.core.Timeline, moving: () => gsap.core.Animation[], ready: Promise<unknown> = Promise.resolve()) {
    let inView = false;
    let held: gsap.core.Animation[] = [];
    onView(
        page,
        () => {
            inView = true;
            void ready.then(() => {
                if (!inView) return;
                build.play();
                held.forEach((a) => a.resume());
                held = [];
            });
        },
        () => {
            inView = false;
            build.pause();
            const running = moving().filter((a) => !a.paused());
            running.forEach((a) => a.pause());
            held.push(...running);
        },
    );
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;


const BAYER8 = [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9,
    41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];
export const bayer = (x: number, y: number) => (BAYER8[(y & 7) * 8 + (x & 7)] + 0.5) / 64;
