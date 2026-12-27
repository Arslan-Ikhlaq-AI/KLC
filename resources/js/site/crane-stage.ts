import parts from '@/site/crane-parts.json';

/*
 * The lift estimator's picture: a mobile crane seen from the side that
 * takes the shape of the lift on the sliders. Its boom rises and runs out
 * to the height and the distance, and a test weight with the load written
 * on it hangs from the hook.
 *
 * The truck, the boom's sections, the sheaves, the weight and the hook are
 * renders (storage/app/lifts/tools/crane.py); they are put together and
 * moved here. Distances are to scale with each other. The crane is drawn
 * a little larger than that, so it does not shrink away on a high lift.
 */

export type Lift = { load: number; height: number; radius: number };

type Part = keyof typeof parts;
type Point = { x: number; y: number };

/** Metres on the crane, from the middle of its slew ring on the ground. */
const PIVOT = { x: -1.55, y: 2.95 };
const RAM = { x: 0.75, y: 2.1 };
const FRONT = 8.4;
const BASE = 10;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export class CraneStage {
    /** The measure being changed: its line is drawn in yellow. */
    active: keyof Lift | null = null;
    /** The units, in the language of the page. */
    units = { tonnes: 't', metres: 'm' };

    private ctx: CanvasRenderingContext2D;
    private width = 0;
    private height = 0;
    private images = new Map<Part, HTMLImageElement>();
    private wanted: Lift;
    private now: Lift;
    private frame = 0;
    private last = 0;
    private time = 0;
    private started = false;
    private loading = false;
    private swing = { at: 0, v: 0 };
    private hung: number | null = null;
    private speed = 0;

    constructor(
        private canvas: HTMLCanvasElement,
        lift: Lift,
        private still: boolean,
    ) {
        this.ctx = canvas.getContext('2d')!;
        this.wanted = { ...lift };
        // It opens low and close in, and reaches out once it is seen.
        this.now = still ? { ...lift } : { load: 1, height: 3, radius: 7 };
        this.resize();
    }

    resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        this.width = this.canvas.clientWidth;
        this.height = this.canvas.clientHeight;
        this.canvas.width = Math.round(this.width * ratio);
        this.canvas.height = Math.round(this.height * ratio);
        this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        this.ctx.imageSmoothingQuality = 'high';
        this.hung = null;
        this.draw();
    }

    async load() {
        if (this.loading) {
            return;
        }

        this.loading = true;

        await Promise.all(
            (Object.keys(parts) as Part[]).map(async (name) => {
                const image = new Image();

                image.src = `/media/lifts/${name === 'hook' ? 'hook' : `crane/${String(name)}`}.webp`;

                try {
                    await image.decode();
                    this.images.set(name, image);
                } catch {
                    // A part that does not arrive is left out.
                }
            }),
        );
        this.started = true;
        this.draw();
    }

    set(lift: Lift) {
        this.wanted = { ...lift };

        if (this.still) {
            this.now = { ...lift };
            this.draw();
        }
    }

    start() {
        if (this.frame || this.still) {
            return;
        }

        this.last = performance.now();

        const tick = (at: number) => {
            this.frame = requestAnimationFrame(tick);

            const dt = Math.min((at - this.last) / 1000, 0.1);

            this.last = at;

            if (this.started) {
                this.step(dt);
                this.draw();
            }
        };

        this.frame = requestAnimationFrame(tick);
    }

    stop() {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
    }

    private step(dt: number) {
        const ease = 1 - Math.exp(-dt * 3.6);

        this.time += dt;

        for (const key of ['load', 'height', 'radius'] as const) {
            this.now[key] = mix(this.now[key], this.wanted[key], ease);
        }

        // The load trails behind the boom as it moves, then settles.
        const { hang } = this.shape();
        const speed = this.hung === null || !dt ? 0 : (hang.x - this.hung) / dt;
        const push = dt ? (speed - this.speed) * 0.8 : 0;

        this.hung = hang.x;
        this.speed = speed;
        this.swing.v += Math.max(-60, Math.min(60, -push));

        for (let left = dt; left > 0; left -= 1 / 90) {
            const d = Math.min(left, 1 / 90);

            this.swing.v +=
                (-6.2 * this.swing.at -
                    1.1 * this.swing.v +
                    Math.sin(this.time * 0.9) * 4) *
                d;
            this.swing.at += this.swing.v * d;
        }
    }

    /** Where everything is for the lift in hand, in pixels. */
    private shape() {
        const { load, height, radius } = this.now;
        const ground = this.height - 58;
        const grown = Math.pow(load / 12, 0.22);
        let k = 30;

        // Draw it as large as it will go.
        for (;;) {
            const kc = Math.min(34, Math.max(k * 1.3, this.width / 62));
            const kw = kc * grown;
            const kh = kc * 0.72 * Math.sqrt(grown);
            const slew = 6 + FRONT * kc;
            const foot = {
                x: slew + PIVOT.x * kc,
                y: ground - PIVOT.y * kc,
            };
            const hang: Point = {
                x: slew + Math.max(radius * k, 2.2 * kc),
                y: ground - height * k - 3.42 * kw,
            };
            let end: Point = { x: hang.x - 0.8 * kc, y: hang.y };
            let angle = 0;
            let reach = 0;

            // The rope leaves the far side of the sheave, which turns
            // with the boom: settle the two together.
            for (let i = 0; i < 4; i++) {
                const x =
                    hang.x -
                    (0.36 + 0.5 * Math.cos(angle) + 0.08 * Math.sin(angle)) *
                        kc;
                let y = hang.y - 2.3 * kh - 1.3 * kc;
                const across = x - foot.x;
                const least = (BASE + 0.9) * kc;

                if (Math.hypot(across, foot.y - y) < least) {
                    y =
                        foot.y -
                        Math.sqrt(Math.max(0, least * least - across * across));
                }

                end = { x, y };
                angle = Math.atan2(foot.y - y, across);
                reach = Math.hypot(across, foot.y - y);
            }

            const right = hang.x + 1.05 * kw + 74;

            if (k < 0.8 || (end.y - 0.7 * kc > 10 && right < this.width)) {
                return {
                    ground,
                    k,
                    kc,
                    kw,
                    kh,
                    slew,
                    foot,
                    hang,
                    end,
                    angle,
                    reach,
                };
            }

            k *= 0.975;
        }
    }

    /** Draws a part with its own zero at 0,0, `scale` pixels a metre. */
    private part(name: Part, scale: number) {
        const image = this.images.get(name);
        const at = parts[name];
        const s = scale / at.ppm;

        if (image) {
            this.ctx.drawImage(image, -at.x * s, -at.y * s, at.w * s, at.h * s);
        }
    }

    private draw() {
        const { ctx, width, height } = this;

        ctx.clearRect(0, 0, width, height);

        if (!this.started || !width) {
            return;
        }

        const at = this.shape();
        const { ground, kc, kw, kh, slew, foot, hang, end } = at;
        const drop = this.now.height * at.k;

        this.shadow(
            slew - 1.9 * kc,
            ground + 0.12 * kc,
            7.4 * kc,
            0.42 * kc,
            0.5,
        );
        this.shadow(
            hang.x + this.swing.at,
            ground + 0.12 * kc,
            1.35 * kw,
            0.26 * kw,
            0.42 / (1 + drop / 260),
        );
        this.measures(at);

        // The boom, from its thinnest section back to its thickest.
        ctx.save();
        ctx.translate(foot.x, foot.y);
        ctx.rotate(-at.angle);

        const run = (at.reach - BASE * kc) / 3;

        ctx.save();
        ctx.translate(at.reach, 0);
        this.part('head', kc);
        ctx.restore();

        for (let i = 4; i > 1; i--) {
            this.section(
                `boom${i}` as Part,
                BASE * kc + run * (i - 2) - kc,
                BASE * kc + run * (i - 1),
                kc,
            );
        }

        this.part('boom1', kc);
        ctx.restore();

        this.ram(at);

        ctx.save();
        ctx.translate(slew, ground);
        this.part('crane', kc);
        ctx.restore();

        // The rope, the hook and the weight, swinging from the sheave.
        const top = end.y + 0.1 * kc;

        ctx.save();
        ctx.translate(hang.x, top);
        ctx.rotate(-this.swing.at / Math.max(hang.y - top, 40));

        const line = hang.y - top;

        ctx.strokeStyle = '#3d434a';
        ctx.lineWidth = Math.max(1, 0.05 * kc);

        for (const x of [-0.24, 0.24]) {
            ctx.beginPath();
            ctx.moveTo(x * 0.3 * kh, 0);
            ctx.lineTo(x * kh, line - 1.9 * kh);
            ctx.stroke();
        }

        ctx.translate(0, line);
        ctx.save();
        ctx.translate(0, 0.12 * kh);
        this.part('hook', kh);
        ctx.restore();
        ctx.translate(0, 3.42 * kw);
        this.part('weight', kw);
        this.write(
            `${Math.round(this.now.load)} ${this.units.tonnes}`,
            0,
            -0.72 * kw,
            0.66 * kw,
            '#f5b800',
            1.9 * kw,
        );
        ctx.restore();
    }

    /** One section run out of the next: its collar is kept in shape and
        the plain length behind it is stretched to fit. */
    private section(name: Part, from: number, to: number, kc: number) {
        const image = this.images.get(name);
        const { x, y, w, h, ppm } = parts[name];

        if (!image) {
            return;
        }

        const s = kc / ppm;
        const collar = w - x - 5.4 * ppm;
        const joint = to - (collar - (w - x - 6 * ppm)) * s;

        this.ctx.drawImage(
            image,
            x + ppm * 0.1,
            0,
            5.2 * ppm,
            h,
            from,
            -y * s,
            Math.max(0, joint - from) + 0.5,
            h * s,
        );
        this.ctx.drawImage(
            image,
            w - collar,
            0,
            collar,
            h,
            joint,
            -y * s,
            collar * s,
            h * s,
        );
    }

    /** The ram that raises the boom: a barrel and its bright rod. */
    private ram({
        slew,
        ground,
        foot,
        angle,
        kc,
    }: ReturnType<CraneStage['shape']>) {
        const { ctx } = this;
        const low = { x: slew + RAM.x * kc, y: ground - RAM.y * kc };
        const high = {
            x: foot.x + (3.9 * Math.cos(angle) + 0.62 * Math.sin(angle)) * kc,
            y: foot.y - (3.9 * Math.sin(angle) - 0.62 * Math.cos(angle)) * kc,
        };
        const length = Math.hypot(high.x - low.x, high.y - low.y);

        ctx.save();
        ctx.translate(low.x, low.y);
        ctx.rotate(Math.atan2(high.y - low.y, high.x - low.x));

        const bar = (
            from: number,
            to: number,
            thick: number,
            tones: string[],
        ) => {
            const shade = ctx.createLinearGradient(0, -thick / 2, 0, thick / 2);

            tones.forEach((tone, i) =>
                shade.addColorStop(i / (tones.length - 1), tone),
            );
            ctx.fillStyle = shade;
            ctx.fillRect(from, -thick / 2, to - from, thick);
        };

        bar(0, length, 0.2 * kc, ['#8d949b', '#f4f6f7', '#a9b0b6', '#565d64']);
        bar(0, Math.min(2.5 * kc, length * 0.82), 0.36 * kc, [
            '#343a40',
            '#6b737b',
            '#2b3035',
            '#15181b',
        ]);
        ctx.restore();
    }

    /** The height and the distance, as two fine lines with their figures. */
    private measures({
        slew,
        ground,
        hang,
        k,
        kw,
    }: ReturnType<CraneStage['shape']>) {
        const { ctx } = this;
        const { metres } = this.units;
        const line = (from: Point, to: Point, on: boolean) => {
            const flat = from.y === to.y;

            ctx.strokeStyle = on ? '#c99400' : 'rgb(31 36 40 / 0.38)';
            ctx.lineWidth = on ? 2 : 1;
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);

            for (const end of [from, to]) {
                ctx.moveTo(end.x - (flat ? 0 : 5), end.y - (flat ? 5 : 0));
                ctx.lineTo(end.x + (flat ? 0 : 5), end.y + (flat ? 5 : 0));
            }

            ctx.stroke();
        };
        const low = ground + 30;
        const side = hang.x + 1.05 * kw + 16;
        const bottom = ground - this.now.height * k;

        line(
            { x: slew, y: low },
            { x: hang.x, y: low },
            this.active === 'radius',
        );
        this.write(
            `${Math.round(this.now.radius)} ${metres}`,
            (slew + hang.x) / 2,
            low + 15,
            16,
            '#111827',
        );
        line(
            { x: side, y: ground },
            { x: side, y: bottom },
            this.active === 'height',
        );
        this.write(
            `${Math.round(this.now.height)} ${metres}`,
            side + 12,
            (ground + bottom) / 2,
            16,
            '#111827',
            undefined,
            'left',
        );
    }

    private write(
        text: string,
        x: number,
        y: number,
        size: number,
        ink: string,
        room?: number,
        align: CanvasTextAlign = 'center',
    ) {
        const { ctx } = this;

        ctx.font = `800 ${size}px 'Urbanist Variable', 'IBM Plex Sans Arabic', sans-serif`;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = ink;
        ctx.fillText(text, x, y, room);
    }

    private shadow(x: number, y: number, w: number, h: number, dark: number) {
        const { ctx } = this;
        const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);

        fade.addColorStop(0, `rgb(40 32 12 / ${dark})`);
        fade.addColorStop(0.6, `rgb(40 32 12 / ${dark * 0.6})`);
        fade.addColorStop(1, 'rgb(40 32 12 / 0)');
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(w, h);
        ctx.fillStyle = fade;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
    }
}
