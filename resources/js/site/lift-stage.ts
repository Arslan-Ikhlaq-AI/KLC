import manifest from '@/site/lift-frames.json';

/*
 * The moving picture of the "What our cranes lift" section. A hook block
 * on wire rope brings each load down into view, and lifts it away again
 * when the next is chosen.
 *
 * The pictures are renders (storage/app/lifts/tools/loads.py), each load
 * in a few angles about its rope, so it can turn slowly as it hangs. The
 * movement is worked out here from a few springs: the rope stretches when
 * the weight comes to rest on it, the whole line swings from the boom far
 * above the screen, the load tips about the hook, and it twists. Heavier
 * loads move more slowly and swing less.
 */

export const LOADS = [
    { id: 'chiller', load: 8, crane: 50 },
    { id: 'truss', load: 14, crane: 100 },
    { id: 'beam', load: 45, crane: 200 },
    { id: 'column', load: 130, crane: 500 },
    { id: 'reactor', load: 300, crane: 1000 },
] as const;

type Id = (typeof LOADS)[number]['id'];

/**
 * How each load is shown: `fill` is its share of the room there is,
 * `hook` the size of the hook block beside it, `parts` the parts of rope,
 * `foot` and `flat` the width and the depth of its shadow, `calm` how
 * heavily it moves (0 lively, 1 barely).
 */
const LOOK: Record<
    Id,
    {
        fill: number;
        hook: number;
        parts: number;
        foot: number;
        flat: number;
        calm: number;
    }
> = {
    chiller: {
        fill: 0.82,
        hook: 0.8,
        parts: 2,
        foot: 0.96,
        flat: 0.1,
        calm: 0,
    },
    truss: {
        fill: 0.86,
        hook: 1.45,
        parts: 2,
        foot: 0.98,
        flat: 0.035,
        calm: 0.15,
    },
    beam: {
        fill: 0.88,
        hook: 1.6,
        parts: 4,
        foot: 0.98,
        flat: 0.04,
        calm: 0.4,
    },
    column: { fill: 1, hook: 1.7, parts: 4, foot: 0.8, flat: 0.2, calm: 0.6 },
    reactor: {
        fill: 1,
        hook: 2.2,
        parts: 6,
        foot: 0.86,
        flat: 0.1,
        calm: 0.85,
    },
};

const FRAMES = manifest.frames;
const HOOK = manifest.hook;
const UP = 1.15;
const DOWN = 2.3;

const clamp = (value: number, low: number, high: number) =>
    Math.max(low, Math.min(high, value));
const smooth = (value: number) => {
    const t = clamp(value, 0, 1);

    return t * t * t * (t * (t * 6 - 15) + 10);
};

type Phase = 'wait' | 'down' | 'hang' | 'up';

export class LiftStage {
    /** Called with the reading on the hook while a load is picked up. */
    onWeight: (tonnes: number) => void = () => {};

    private ctx: CanvasRenderingContext2D;
    private width = 0;
    private height = 0;
    private small = false;
    private frame = 0;
    private last = 0;
    private images = new Map<string, HTMLImageElement>();
    private sets = new Map<Id, Promise<void>>();
    private ready = new Set<Id>();
    private hookReady = false;
    private strand: CanvasPattern | null = null;

    private shown = 0;
    private wanted = 0;
    private phase: Phase = 'wait';
    private clock = 0;
    private time = 0;
    private from = 0;
    private reading = 0;
    private readFrom = 0;

    /** Height above rest as asked for, and as the stretching rope has it. */
    private lift = 0;
    private rope = { at: 0, v: 0 };
    private swing = { at: 0, v: 0 };
    private tip = { at: 0, v: 0 };
    private twist = { at: 0, v: 0 };

    constructor(
        private canvas: HTMLCanvasElement,
        private still: boolean,
    ) {
        this.ctx = canvas.getContext('2d')!;
        this.resize();
        this.lift = this.rope.at = this.away();
    }

    resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;

        if (!width || !height) {
            return;
        }

        const parked = this.phase === 'wait';

        this.width = width;
        this.height = height;
        this.small = width * ratio < 900;
        this.canvas.width = Math.round(width * ratio);
        this.canvas.height = Math.round(height * ratio);
        this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        this.ctx.imageSmoothingQuality = 'high';

        if (parked) {
            this.lift = this.rope.at = this.away();
        }

        this.draw();
    }

    /** Fetches a load's pictures. The hook comes with the first. */
    load(index: number) {
        const { id } = LOADS[index];
        let set = this.sets.get(id);

        if (!set) {
            const size = this.small ? 's' : 'l';
            const names = Array.from(
                { length: FRAMES },
                (_, i) => `${id}-${i}-${size}`,
            );

            if (!this.hookReady) {
                names.push('hook');
            }

            set = Promise.all(names.map((name) => this.fetch(name))).then(
                () => {
                    this.ready.add(id);
                    this.hookReady = true;

                    if (this.still) {
                        this.draw();
                    }
                },
            );
            this.sets.set(id, set);
        }

        return set;
    }

    private async fetch(name: string) {
        const key = name.replace(/-[sl]$/, '');
        const image = new Image();

        image.src = `/media/lifts/${name}.webp`;

        try {
            await image.decode();
            this.images.set(key, image);
        } catch {
            // A picture that does not arrive is left out of the drawing.
        }
    }

    show(index: number) {
        this.wanted = index;
        void this.load(index);

        if (this.still) {
            this.shown = index;
            this.phase = 'hang';
            this.lift = this.rope.at = 0;
            this.onWeight(LOADS[index].load);
            this.draw();

            return;
        }

        if (
            index !== this.shown &&
            (this.phase === 'hang' || this.phase === 'down')
        ) {
            this.enter('up');
        }
    }

    /** A push from the mouse as it crosses the load. */
    push(speed: number) {
        const give = 1 - LOOK[LOADS[this.shown].id].calm * 0.75;

        this.swing.v = clamp(this.swing.v + speed * give, -90, 90);
        this.twist.v = clamp(this.twist.v + speed * give * 0.012, -1, 1);
    }

    start() {
        if (this.frame || this.still) {
            return;
        }

        this.last = performance.now();

        const tick = (now: number) => {
            this.frame = requestAnimationFrame(tick);

            let left = Math.min((now - this.last) / 1000, 0.2);

            this.last = now;

            while (left > 0) {
                const dt = Math.min(left, 1 / 90);

                this.step(dt);
                left -= dt;
            }

            this.draw();
        };

        this.frame = requestAnimationFrame(tick);
    }

    stop() {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
    }

    /** Far enough up for the load to be out of sight. */
    private away() {
        return this.height * 1.12;
    }

    private enter(phase: Phase) {
        this.phase = phase;
        this.clock = 0;
        this.from = this.lift;
    }

    private step(dt: number) {
        this.time += dt;
        this.clock += dt;

        const { calm } = LOOK[LOADS[this.shown].id];

        if (this.phase === 'wait') {
            if (this.ready.has(LOADS[this.wanted].id)) {
                const side = this.wanted % 2 ? -1 : 1;
                const next = LOOK[LOADS[this.wanted].id].calm;

                this.shown = this.wanted;
                this.lift = this.rope.at = this.away();
                this.rope.v = 0;
                // It arrives still swinging a little from the slew.
                this.swing = { at: side * (34 - 20 * next), v: 0 };
                this.tip = { at: 0, v: 0 };
                this.twist = { at: -side * 0.95, v: 0 };
                this.readFrom = this.reading;
                this.enter('down');
            }
        } else if (this.phase === 'down') {
            const part = this.clock / (DOWN + calm * 0.9);
            const read = smooth((part - 0.35) / 0.65);

            this.lift =
                (this.from * (1 - smooth(0.12 + part * 0.88))) /
                (1 - smooth(0.12));
            this.reading =
                this.readFrom + (LOADS[this.shown].load - this.readFrom) * read;
            this.onWeight(Math.round(this.reading));

            if (part >= 1) {
                this.lift = 0;
                this.enter('hang');
            }
        } else if (this.phase === 'up') {
            const part = this.clock / (UP + calm * 0.35);

            this.lift = this.from + (this.away() - this.from) * smooth(part);

            if (part >= 0.96) {
                this.enter('wait');
            }
        }

        // The rope gives as the weight comes on, then settles.
        const bounce = 7.4 - calm * 2.6;
        const before = this.rope.v;

        this.rope.v +=
            (bounce * bounce * (this.lift - this.rope.at) -
                2 * 0.3 * bounce * this.rope.v) *
            dt;
        this.rope.at += this.rope.v * dt;

        const jerk = (this.rope.v - before) / dt;

        // A breath of wind keeps it from ever standing quite still.
        const wind =
            (Math.sin(this.time * 0.53) + Math.sin(this.time * 0.91 + 1.7)) *
            (7 - 4.6 * calm);
        const beat = 1.75 - calm * 0.35;
        const pull =
            beat * beat * -this.swing.at -
            2 * 0.13 * beat * this.swing.v +
            wind;

        this.swing.v += pull * dt;
        this.swing.at += this.swing.v * dt;

        const sway = 4.1 - calm * 1.3;

        this.tip.v +=
            (-sway * sway * this.tip.at -
                2 * 0.16 * sway * this.tip.v -
                pull * 0.0011 * (1 - calm * 0.5) +
                jerk * 0.0000025) *
            dt;
        this.tip.at += this.tip.v * dt;

        const turn = 0.62 - calm * 0.12;

        this.twist.v +=
            (turn * turn * (Math.sin(this.time * 0.21) * 0.35 - this.twist.at) -
                2 * 0.2 * turn * this.twist.v) *
            dt;
        this.twist.at = clamp(this.twist.at + this.twist.v * dt, -1, 1);
    }

    private draw() {
        const { ctx, width, height } = this;
        const { id } = LOADS[this.shown];
        const look = LOOK[id];
        const pic = manifest.loads[id];

        ctx.clearRect(0, 0, width, height);

        if (!this.ready.has(id) || this.phase === 'wait') {
            return;
        }

        // Fit the load, its hook and a length of rope between the top of
        // the section and the ground.
        const ground = height * manifest.ground;
        const gap = clamp(height * 0.028, 10, 24);
        const below = pic.h * (pic.foot - pic.hookY);
        const above = look.hook * 2.15 * pic.pxPerM;
        const k =
            Math.min(
                (width * 0.98) / pic.w,
                (ground - gap - height * 0.13) / (below + above),
            ) * look.fill;
        const w = pic.w * k;
        const metre = look.hook * pic.pxPerM * k;
        const rest = ground - gap - below * k;
        const middle = width / 2;
        const eye = rest - this.rope.at;
        const pivot = -height * 1.1;
        const angle = -this.swing.at / (rest - pivot);
        const lifted = clamp(this.rope.at / (height * 0.75), 0, 1);

        this.shadow(
            middle + this.swing.at,
            ground,
            w * look.foot,
            w * look.foot * look.flat,
            1 - lifted,
        );

        ctx.save();
        ctx.translate(middle, pivot);
        ctx.rotate(angle);
        ctx.translate(0, eye - pivot);

        this.ropes(look.parts, metre, eye - pivot);

        const hook = this.images.get('hook');

        if (hook) {
            const s = metre / HOOK.pxPerM;

            ctx.drawImage(
                hook,
                -HOOK.w * HOOK.hookX * s,
                -(HOOK.h * HOOK.hookY - manifest.seat * HOOK.pxPerM) * s,
                HOOK.w * s,
                HOOK.h * s,
            );
        }

        ctx.rotate(this.tip.at);

        const spot = ((this.twist.at + 1) / 2) * (FRAMES - 1);
        const low = Math.min(Math.floor(spot), FRAMES - 2);

        [low, low + 1].forEach((at, second) => {
            const image = this.images.get(`${id}-${at}`);

            if (image) {
                ctx.globalAlpha = second ? spot - low : 1;
                ctx.drawImage(
                    image,
                    -pic.hookX * w,
                    -pic.hookY * pic.h * k,
                    w,
                    pic.h * k,
                );
            }
        });
        ctx.restore();
    }

    /** The parts of rope from the hook block up out of the picture. */
    private ropes(parts: number, metre: number, length: number) {
        const { ctx } = this;
        const thick = clamp(metre * 0.045, 1.6, 4.2);
        const top = -metre * (HOOK.ropeAt - manifest.seat);

        this.strand ??= this.weave();

        for (let i = 0; i < parts; i++) {
            const x = metre * 0.42 * ((i / (parts - 1)) * 2 - 1);

            ctx.save();
            ctx.translate(x - thick / 2, top);
            ctx.scale(thick / 8, thick / 8);
            ctx.fillStyle = this.strand ?? '#3a3f45';
            ctx.fillRect(0, (-length * 8) / thick, 8, (length * 8) / thick);
            ctx.restore();
        }
    }

    /** Wire rope: slanting strands, with light across its round. */
    private weave() {
        const tile = document.createElement('canvas');

        tile.width = 8;
        tile.height = 12;

        const c = tile.getContext('2d')!;

        c.fillStyle = '#6d747c';
        c.fillRect(0, 0, 8, 12);
        c.strokeStyle = '#2b3036';
        c.lineWidth = 1.8;

        for (let y = -12; y <= 24; y += 6) {
            c.beginPath();
            c.moveTo(-1, y + 5);
            c.lineTo(9, y - 3);
            c.stroke();
        }

        const round = c.createLinearGradient(0, 0, 8, 0);

        round.addColorStop(0, 'rgb(15 18 22 / 0.7)');
        round.addColorStop(0.35, 'rgb(255 255 255 / 0.28)');
        round.addColorStop(1, 'rgb(15 18 22 / 0.75)');
        c.fillStyle = round;
        c.fillRect(0, 0, 8, 12);

        return this.ctx.createPattern(tile, 'repeat');
    }

    /** Wide and faint while the load is high, close and dark as it lands. */
    private shadow(x: number, y: number, w: number, h: number, near: number) {
        const { ctx } = this;

        [
            { grow: 1.4 - near * 0.24, dark: 0.15 },
            { grow: 1.1 - near * 0.08, dark: 0.24 },
        ].forEach(({ grow, dark }) => {
            const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
            const ink = (alpha: number) =>
                `rgb(24 29 36 / ${alpha * dark * near * near})`;

            fade.addColorStop(0, ink(1));
            fade.addColorStop(0.55, ink(0.72));
            fade.addColorStop(0.82, ink(0.2));
            fade.addColorStop(1, ink(0));
            ctx.save();
            ctx.translate(x, y + h * 0.15);
            ctx.scale((w / 2) * grow, Math.max(h, 7) * grow);
            ctx.fillStyle = fade;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        });
    }
}
