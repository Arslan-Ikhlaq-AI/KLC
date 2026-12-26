/*
 * The path through "How it works", drawn in three dimensions.
 *
 * A glossy tube runs through one ball per step, dipping towards the viewer
 * and away again between them, and casts a soft shadow on the page. As the
 * section is scrolled a yellow light travels along the tube, shedding
 * sparks and leaving the tube yellow behind it. Each ball it reaches turns
 * yellow, swells for a moment and sends out a ring; once the light has
 * reached the end it keeps passing along the finished path.
 *
 * The scene is measured in page pixels: one unit at the depth of the balls
 * is one pixel, so the balls can be placed from the position of the steps'
 * own text. Everything is laid out left to right and mirrored for Arabic.
 *
 * This file is loaded on its own, when the section comes near the screen,
 * because three.js is large. Without it (or without WebGL) the steps keep
 * the flat line they are drawn with in the stylesheet.
 */
import {
    BufferGeometry,
    CanvasTexture,
    CatmullRomCurve3,
    Color,
    DirectionalLight,
    DoubleSide,
    Float32BufferAttribute,
    Group,
    MathUtils,
    Mesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    MeshStandardMaterial,
    NoToneMapping,
    PerspectiveCamera,
    PMREMGenerator,
    RingGeometry,
    Scene,
    SphereGeometry,
    Sprite,
    SpriteMaterial,
    SRGBColorSpace,
    TorusGeometry,
    TubeGeometry,
    Vector3,
    WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type StepsPathOptions = {
    /** The box the steps are laid out in. Positions are measured from it. */
    box: HTMLElement;
    /** Where the canvas goes. It overhangs the box so nothing is clipped. */
    stage: HTMLElement;
    /** One element per step, in reading order. */
    items: HTMLElement[];
    /** The page reads right to left. */
    rtl: boolean;
    /** How many steps the light has reached so far. */
    onProgress: (lit: number) => void;
    /** The browser took the drawing surface away; go back to the flat line. */
    onLost: () => void;
};

type Row = {
    y: number;
    /** The row's height on the page, measured from the box. */
    ry: number;
    curve: CatmullRomCurve3;
    len: number;
    segs: number;
    base: Mesh<TubeGeometry, MeshStandardMaterial>;
    lit: Mesh<TubeGeometry, MeshPhysicalMaterial>;
    shade: Mesh<BufferGeometry, MeshBasicMaterial>;
    /** Where this row starts along the whole path, and its share of it. */
    from: number;
    share: number;
    /** How much of this row the light has covered. */
    done: number;
};

type Stop = {
    el: HTMLElement;
    index: number;
    group: Group;
    ball: Mesh<SphereGeometry, MeshPhysicalMaterial>;
    ring: Mesh<TorusGeometry, MeshStandardMaterial>;
    orbit: Mesh<TorusGeometry, MeshStandardMaterial>;
    pulse: Mesh<RingGeometry, MeshBasicMaterial>;
    shade: Sprite;
    x: number;
    y: number;
    home: number;
    row: number;
    /** Where the ball sits along its row, from 0 to 1. */
    at: number;
    on: boolean;
    /** 0 unlit, 1 lit, moving between the two. */
    glow: number;
    /** Seconds since the ball was last reached or pointed at. */
    since: number;
    spin: number;
    /** Extra spin after being pointed at, fading out. */
    kick: number;
};

type Spark = {
    sprite: Sprite;
    age: number;
    life: number;
    size: number;
    vx: number;
    vy: number;
    vz: number;
};

const RADIAL = 14;
/**
 * The camera's angle of view, in degrees. It is kept narrow, a long lens,
 * so the balls at the ends of a wide row stay round instead of stretching.
 */
const LENS = 14;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

/** A square canvas painted with a gradient from its middle outwards. */
function radial(stops: [number, string][]): CanvasTexture {
    const canvas = document.createElement('canvas');

    canvas.width = canvas.height = 128;

    const paint = canvas.getContext('2d');

    if (paint) {
        const fill = paint.createRadialGradient(64, 64, 0, 64, 64, 64);

        for (const [at, colour] of stops) {
            fill.addColorStop(at, colour);
        }

        paint.fillStyle = fill;
        paint.fillRect(0, 0, 128, 128);
    }

    const texture = new CanvasTexture(canvas);

    texture.colorSpace = SRGBColorSpace;

    return texture;
}

/** A strip that is dark along its middle and clear at both edges. */
function band(): CanvasTexture {
    const canvas = document.createElement('canvas');

    canvas.width = 64;
    canvas.height = 4;

    const paint = canvas.getContext('2d');

    if (paint) {
        const fill = paint.createLinearGradient(0, 0, 64, 0);

        fill.addColorStop(0, 'rgba(31,36,40,0)');
        fill.addColorStop(0.5, 'rgba(31,36,40,1)');
        fill.addColorStop(1, 'rgba(31,36,40,0)');
        paint.fillStyle = fill;
        paint.fillRect(0, 0, 64, 4);
    }

    const texture = new CanvasTexture(canvas);

    texture.colorSpace = SRGBColorSpace;

    return texture;
}

/**
 * Draws the path into `stage` and keeps it in step with the page. Returns
 * a function that removes it again, or null when WebGL is not available.
 */
export function mountStepsPath({
    box,
    stage,
    items,
    rtl,
    onProgress,
    onLost,
}: StepsPathOptions): (() => void) | null {
    if (!items.length) {
        return null;
    }

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: WebGLRenderer;

    try {
        renderer = new WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'low-power',
        });
    } catch {
        return null;
    }

    const canvas = renderer.domElement;

    canvas.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = NoToneMapping;

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const room = pmrem.fromScene(new RoomEnvironment(), 0.04);

    pmrem.dispose();
    scene.environment = room.texture;

    const sun = new DirectionalLight(0xffffff, 0.9);

    sun.position.set(-0.5, 1, 1.3);
    scene.add(sun);

    const camera = new PerspectiveCamera(LENS, 1, 1, 8000);
    const world = new Group();

    scene.add(world);

    // The site's palette: pale steel until the light arrives, then safety
    // yellow, with charcoal for the ring around a ball that has been reached.
    const steel = new Color('#c3c9d2');
    const yellow = new Color('#f5b800');
    const pearl = new Color('#eef0f3');
    const rim = new Color('#8d96a3');
    const coal = new Color('#1f2428');

    const baseMaterial = new MeshStandardMaterial({
        color: steel,
        roughness: 0.5,
        envMapIntensity: 0.6,
    });
    const litMaterial = new MeshPhysicalMaterial({
        color: yellow,
        roughness: 0.26,
        clearcoat: 0.6,
        clearcoatRoughness: 0.18,
        envMapIntensity: 0.75,
        emissive: yellow,
        emissiveIntensity: 0.24,
    });

    const glowTexture = radial([
        [0, 'rgba(255,255,255,1)'],
        [0.14, 'rgba(255,228,138,.96)'],
        [0.42, 'rgba(245,184,0,.4)'],
        [1, 'rgba(245,184,0,0)'],
    ]);
    const sparkTexture = radial([
        [0, 'rgba(255,246,214,1)'],
        [0.3, 'rgba(255,205,60,.95)'],
        [1, 'rgba(245,160,0,0)'],
    ]);
    const blobTexture = radial([
        [0, 'rgba(31,36,40,.55)'],
        [0.45, 'rgba(31,36,40,.2)'],
        [1, 'rgba(31,36,40,0)'],
    ]);
    const bandTexture = band();

    const shadeMaterial = new MeshBasicMaterial({
        map: bandTexture,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        side: DoubleSide,
    });

    const light = (texture: CanvasTexture, order: number) => {
        const sprite = new Sprite(
            new SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: false,
                depthWrite: false,
                toneMapped: false,
            }),
        );

        sprite.renderOrder = order;
        sprite.visible = false;
        world.add(sprite);

        return sprite;
    };

    // The travelling light, the tail behind it and the sparks it sheds.
    const head = light(glowTexture, 10);
    const tail = Array.from({ length: 18 }, () => light(glowTexture, 9));
    const sparks: Spark[] = Array.from({ length: 30 }, () => ({
        sprite: light(sparkTexture, 11),
        age: 1,
        life: 1,
        size: 1,
        vx: 0,
        vy: 0,
        vz: 0,
    }));

    const sphere = new SphereGeometry(1, 48, 32);
    const torus = new TorusGeometry(1, 0.062, 14, 90);
    const hoop = new TorusGeometry(1, 0.032, 10, 90);
    const disc = new RingGeometry(0.9, 1, 72);

    const ballMaterial = () =>
        new MeshPhysicalMaterial({
            color: pearl.clone(),
            roughness: 0.2,
            clearcoat: 0.7,
            clearcoatRoughness: 0.1,
            envMapIntensity: 0.8,
            emissive: yellow,
            emissiveIntensity: 0,
        });
    const blob = () => {
        const sprite = new Sprite(
            new SpriteMaterial({
                map: blobTexture,
                transparent: true,
                depthWrite: false,
                toneMapped: false,
            }),
        );

        world.add(sprite);

        return sprite;
    };

    const stops: Stop[] = items.map((el, index) => {
        const group = new Group();
        const ball = new Mesh(sphere, ballMaterial());
        const ring = new Mesh(
            torus,
            new MeshStandardMaterial({
                color: rim.clone(),
                roughness: 0.32,
                metalness: 0.25,
                envMapIntensity: 0.75,
            }),
        );
        const orbit = new Mesh(
            hoop,
            new MeshStandardMaterial({
                color: yellow.clone(),
                roughness: 0.3,
                metalness: 0.2,
                envMapIntensity: 0.8,
                emissive: yellow,
                emissiveIntensity: 0.25,
            }),
        );
        const pulse = new Mesh(
            disc,
            new MeshBasicMaterial({
                color: yellow,
                transparent: true,
                opacity: 0,
                depthWrite: false,
                toneMapped: false,
            }),
        );

        orbit.visible = false;
        group.add(ball, ring, orbit, pulse);
        world.add(group);

        return {
            el,
            index,
            group,
            ball,
            ring,
            orbit,
            pulse,
            shade: blob(),
            x: 0,
            y: 0,
            home: 0,
            row: 0,
            at: 0,
            on: false,
            glow: 0,
            since: 9,
            spin: index * 1.7,
            kick: 0,
        };
    });

    // The end of the path: a small ball that lights with the last stretch.
    const end = new Mesh(sphere, ballMaterial());
    const endPulse = new Mesh(
        disc,
        new MeshBasicMaterial({
            color: yellow,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            toneMapped: false,
        }),
    );
    const endShade = blob();

    world.add(end, endPulse);

    let width = 0;
    let height = 0;
    /** The camera's distance, at which one unit is one page pixel. */
    let far = 1;
    /** How far the path swings towards and away from the viewer. */
    let depth = 130;
    let rows: Row[] = [];
    let total = 1;
    let ballSize = 12;
    let ringSize = 21;
    let endSize = 8;
    let headSize = 66;
    let tailSize = 26;
    /** Set when the steps are stacked: the path's first and last heights. */
    let column: { from: number; to: number } | null = null;

    /** A place on the canvas, in pixels from its top corner, as a point. */
    const place = (x: number, y: number, z = 0) => {
        const scale = (far - z) / far;
        const across = rtl ? width - x : x;

        return new Vector3(
            (across - width / 2) * scale,
            (height / 2 - y) * scale,
            z,
        );
    };

    /**
     * The path's shadow: a soft band on the page behind it. Where the tube
     * comes towards the viewer the shadow falls further away, wider and
     * fainter, which is what makes the tube read as lifted off the page.
     */
    function shadow(curve: CatmullRomCurve3, length: number) {
        const count = Math.max(40, Math.round(length / 6));
        const back = -depth - 2;
        const backScale = (far - back) / far;
        const positions: number[] = [];
        const uvs: number[] = [];
        const colours: number[] = [];
        const faces: number[] = [];
        const point = new Vector3();
        const along = new Vector3();

        for (let i = 0; i <= count; i++) {
            const u = i / count;

            curve.getPointAt(u, point);
            curve.getTangentAt(u, along);

            const scale = (far - point.z) / far;
            const x = point.x / scale;
            const y = point.y / scale;
            const lift = clamp((point.z + depth) / (2 * depth));
            const drop = 5 + lift * 22;
            const half = 4.5 + lift * 9;
            const ends = smooth(clamp((Math.min(u, 1 - u) * length) / 40));
            const alpha = (0.3 - lift * 0.17) * ends;
            const size = Math.hypot(along.x, along.y) || 1;
            const nx = -along.y / size;
            const ny = along.x / size;

            for (const side of [-1, 1]) {
                positions.push(
                    (x + drop * 0.3 + nx * half * side) * backScale,
                    (y - drop + ny * half * side) * backScale,
                    back,
                );
                uvs.push(side < 0 ? 0 : 1, u);
                colours.push(1, 1, 1, alpha);
            }

            if (i < count) {
                const a = i * 2;

                faces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
            }
        }

        const geometry = new BufferGeometry();

        geometry.setAttribute(
            'position',
            new Float32BufferAttribute(positions, 3),
        );
        geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
        geometry.setAttribute('color', new Float32BufferAttribute(colours, 4));
        geometry.setIndex(faces);

        const mesh = new Mesh(geometry, shadeMaterial);

        mesh.renderOrder = -1;

        return mesh;
    }

    /** The shadow under a ball. */
    function shade(sprite: Sprite, x: number, y: number, size: number) {
        const back = -depth - 1;
        const drop = 5 + 11;
        const spot = place(x, y, 0);
        const scale = (far - back) / far;

        sprite.position.set(
            (spot.x + drop * 0.3) * scale,
            (spot.y - drop) * scale,
            back,
        );
        sprite.scale.set(size * 4.2, size * 2.6, 1);
    }

    function build(points: Vector3[], y: number, thin: number, thick: number) {
        const curve = new CatmullRomCurve3(points, false, 'centripetal', 0.5);
        const len = curve.getLength();
        const segs = Math.max(60, Math.round(len / 3));
        const base = new Mesh(
            new TubeGeometry(curve, segs, thin, RADIAL, false),
            baseMaterial,
        );
        const lit = new Mesh(
            new TubeGeometry(curve, segs, thick, RADIAL, false),
            litMaterial,
        );
        const cast = shadow(curve, len);

        lit.geometry.setDrawRange(0, 0);
        world.add(cast, base, lit);

        const row: Row = {
            y,
            ry: y + stage.offsetTop,
            curve,
            len,
            segs,
            base,
            lit,
            shade: cast,
            from: 0,
            share: 1,
            done: 0,
        };

        return row;
    }

    /** How far along a curve one of its own points lies, from 0 to 1. */
    function measure(curve: CatmullRomCurve3, points: number) {
        const lengths = curve.getLengths(1200);
        const whole = lengths[lengths.length - 1];

        return (key: number) =>
            lengths[Math.round((key / (points - 1)) * 1200)] / whole;
    }

    function layout() {
        width = stage.clientWidth;
        height = stage.clientHeight;

        if (!width || !height) {
            return;
        }

        renderer.setSize(width, height, false);
        far = height / 2 / Math.tan(MathUtils.degToRad(LENS / 2));
        camera.aspect = width / height;
        camera.position.set(0, 0, far);
        camera.near = Math.max(1, far - 700);
        camera.far = far + 900;
        camera.updateProjectionMatrix();

        const small = width < 700;
        const ox = -stage.offsetLeft;
        const oy = -stage.offsetTop;
        /** Where a step's text starts, measured in reading direction. */
        const start = (el: HTMLElement) =>
            rtl
                ? width - (ox + el.offsetLeft + el.offsetWidth)
                : ox + el.offsetLeft;
        /** The far edge of the box, measured the same way. */
        const edge = rtl ? width - ox : ox + box.clientWidth;

        for (const row of rows) {
            row.base.geometry.dispose();
            row.lit.geometry.dispose();
            row.shade.geometry.dispose();
            world.remove(row.base, row.lit, row.shade);
        }

        ballSize = small ? 8 : 12;
        ringSize = small ? 14 : 21;
        endSize = small ? 6 : 8;
        headSize = small ? 46 : 66;
        tailSize = small ? 18 : 26;

        const thin = small ? 1.6 : 2.3;
        const thick = small ? 2.2 : 3.1;
        const stacked =
            stops.length > 1 &&
            stops.every(
                (stop) =>
                    Math.abs(stop.el.offsetLeft - stops[0].el.offsetLeft) < 4,
            );

        if (stacked) {
            // Phones: the steps are one column, so the path runs down
            // beside them, swaying a little from side to side.
            const x = start(stops[0].el) + 22;
            const sway = 9;

            depth = 55;

            for (const stop of stops) {
                stop.x = x;
                stop.y = oy + stop.el.offsetTop + 22;
                stop.row = 0;
            }

            const ys = stops.map((stop) => stop.y);
            const lastY = ys[ys.length - 1];
            const endY = Math.min(height - 4, lastY + 64);
            const points: Vector3[] = [];
            const keys: number[] = [];

            ys.forEach((y, index) => {
                if (index > 0) {
                    const side = index % 2 ? 1 : -1;

                    points.push(
                        place(
                            x + side * sway,
                            (y + ys[index - 1]) / 2,
                            side * depth,
                        ),
                    );
                }

                keys.push(points.length);
                points.push(place(x, y, 0));
            });
            points.push(
                place(x - sway * 0.6, (lastY + endY) / 2, -depth * 0.5),
            );
            points.push(place(x, endY, 0));

            const row = build(points, ys[0], thin, thick);
            const along = measure(row.curve, points.length);

            stops.forEach((stop, index) => {
                stop.at = along(keys[index]);
            });
            rows = [row];
            column = { from: ys[0], to: endY };
        } else {
            // One row on wide screens, two on tablets. Each row's path
            // rises away from the viewer and dips towards them in turn.
            const up = small ? 14 : width < 1000 ? 18 : 30;
            const down = small ? 8 : 14;
            const grouped: { y: number; stops: Stop[] }[] = [];

            depth = small ? 70 : 170;
            column = null;

            for (const stop of stops) {
                stop.x = start(stop.el) + ballSize;
                stop.y = oy + stop.el.offsetTop;

                let group = grouped.find(
                    (entry) => Math.abs(entry.y - stop.y) < 8,
                );

                if (!group) {
                    group = { y: stop.y, stops: [] };
                    grouped.push(group);
                }

                group.stops.push(stop);
            }

            rows = grouped.map((group, index) => {
                const first = index === 0;
                const last = index === grouped.length - 1;
                // The first row starts at its first ball; later rows come
                // in from off the screen. The last row ends at the edge of
                // the steps; earlier rows run off the screen.
                const xs = [
                    ...(first ? [] : [-40]),
                    ...group.stops.map((stop) => stop.x),
                    last ? edge : width + 40,
                ];
                const points: Vector3[] = [];
                const keys: number[] = [];
                let bend = 0;

                xs.forEach((x, at) => {
                    if (at > 0 && x - xs[at - 1] > 90) {
                        const side = bend++ % 2 ? 1 : -1;

                        points.push(
                            place(
                                (x + xs[at - 1]) / 2,
                                group.y + (side > 0 ? down : -up),
                                side * depth,
                            ),
                        );
                    }

                    keys.push(points.length);
                    points.push(place(x, group.y, 0));
                });

                const row = build(points, group.y, thin, thick);
                const along = measure(row.curve, points.length);

                group.stops.forEach((stop, at) => {
                    stop.at = along(keys[at + (first ? 0 : 1)]);
                    stop.row = index;
                });

                return row;
            });
        }

        total = rows.reduce((sum, row) => sum + row.len, 0);

        let covered = 0;

        for (const row of rows) {
            row.from = covered / total;
            row.share = row.len / total;
            covered += row.len;
        }

        for (const stop of stops) {
            stop.group.position.copy(place(stop.x, stop.y, 0));
            stop.ball.scale.setScalar(ballSize);
            stop.ring.scale.setScalar(ringSize);
            stop.home = stop.group.position.y;
            shade(stop.shade, stop.x, stop.y, ballSize);
        }

        const lastRow = rows[rows.length - 1];
        const tip = lastRow.curve.getPointAt(1);

        end.position.copy(tip);
        end.scale.setScalar(endSize);
        endPulse.position.copy(tip);

        const tipScale = (far - tip.z) / far;
        const tipX = tip.x / tipScale + width / 2;

        shade(
            endShade,
            rtl ? width - tipX : tipX,
            height / 2 - tip.y / tipScale,
            endSize * 0.8,
        );
    }

    let shown = still ? 1 : 0;
    let primed = false;
    let last = performance.now();
    let tilt = 0;
    let tiltTo = 0;
    let lean = 0;
    let leanTo = 0;
    let running = false;
    let raf = 0;
    let loop = 0;
    let endGlow = 0;
    let endSince = 9;
    let ended = false;
    let before = -1;
    let owed = 0;
    let reported = -1;

    function shed(from: Vector3) {
        const spark = sparks.find((entry) => entry.age >= entry.life);

        if (!spark) {
            return;
        }

        const turn = Math.random() * Math.PI * 2;
        const speed = 16 + Math.random() * 44;

        spark.age = 0;
        spark.life = 0.55 + Math.random() * 0.6;
        spark.size = (width < 700 ? 4 : 6) + Math.random() * 5;
        spark.vx = Math.cos(turn) * speed;
        spark.vy = Math.sin(turn) * speed * 0.7 + 14;
        spark.vz = (Math.random() - 0.5) * 30;
        spark.sprite.position.copy(from);
    }

    function frame(now: number) {
        // A frame can be stamped a little earlier than the last one drawn
        // by hand, so the step is never allowed to run backwards.
        const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
        /** How far a value moves towards its goal this frame. */
        const ease = (rate: number) => (still ? 1 : Math.min(1, dt * rate));

        last = now;

        if (!rows.length) {
            if (running && !still) {
                raf = requestAnimationFrame(frame);
            }

            return;
        }

        const t = now / 1000;
        const vh = window.innerHeight;
        const top = box.getBoundingClientRect().top;
        const first = rows[0];
        const lastRow = rows[rows.length - 1];
        // The light sets off as the path enters the screen and arrives
        // when the last row is a little above the middle of it.
        const span = vh * 0.42 + (lastRow.ry - first.ry);
        const target = still
            ? 1
            : column
              ? clamp(
                    (vh * 0.62 - (top + stage.offsetTop) - column.from) /
                        (column.to - column.from),
                )
              : clamp((vh * 0.88 - (top + first.ry)) / span);

        if (!primed) {
            // Opened further down the page: the path is already complete.
            primed = true;
            shown = target >= 1 ? 1 : shown;
        }

        shown += (target - shown) * ease(3.2);

        if (Math.abs(target - shown) < 0.0004) {
            shown = target;
        }

        for (const row of rows) {
            row.done = clamp((shown - row.from) / row.share);
            row.lit.geometry.setDrawRange(
                0,
                Math.floor(row.done * row.segs) * RADIAL * 6,
            );
        }

        let count = 0;

        for (const stop of stops) {
            const on = shown > 0.004 && rows[stop.row].done >= stop.at - 0.003;

            if (on && !stop.on && !still) {
                stop.since = 0;
            }

            stop.on = on;
            count += on ? 1 : 0;
            stop.glow += ((on ? 1 : 0) - stop.glow) * ease(5);
            stop.kick += (0 - stop.kick) * ease(1.6);
            stop.since += dt;

            stop.ball.material.color.copy(pearl).lerp(yellow, stop.glow);
            stop.ball.material.emissiveIntensity = stop.glow * 0.3;
            stop.ring.material.color.copy(rim).lerp(coal, stop.glow);

            const pop =
                stop.since < 0.7
                    ? Math.sin((stop.since / 0.7) * Math.PI) * 0.38
                    : 0;

            stop.ball.scale.setScalar(ballSize * (1 + pop));
            stop.spin +=
                dt * (still ? 0 : 0.55 + stop.glow * 0.9 + stop.kick * 5);
            stop.ring.rotation.set(
                1.18 + 0.16 * Math.sin(t * 0.7 + stop.index),
                stop.spin,
                0,
            );

            // A second, finer ring swings out around a ball once it is lit.
            stop.orbit.visible = stop.glow > 0.02;
            stop.orbit.scale.setScalar(ringSize * (0.7 + 0.62 * stop.glow));
            stop.orbit.rotation.set(
                0.5 + 0.2 * Math.sin(t * 0.5 + stop.index * 2),
                -stop.spin * 0.7,
                0.9,
            );

            stop.group.position.y =
                stop.home +
                (still ? 0 : Math.sin(t * 1.3 + stop.index * 1.1) * 2.2);

            const wave = Math.min(1, stop.since / 1.1);

            stop.pulse.scale.setScalar(ringSize * (1 + wave * 1.6));
            stop.pulse.material.opacity =
                stop.since < 1.1 ? (1 - wave) * 0.45 : 0;
        }

        const done = shown >= 0.985;

        if (done && !ended) {
            endSince = 0;
        }

        ended = done;
        endSince += dt;
        endGlow += ((done ? 1 : 0) - endGlow) * ease(5);
        end.material.color.copy(pearl).lerp(yellow, endGlow);
        end.material.emissiveIntensity = endGlow * 0.3;

        const endWave = Math.min(1, endSince / 1.3);

        endPulse.scale.setScalar(endSize * (1.4 + endWave * 4));
        endPulse.material.opacity =
            !still && endSince < 1.3 ? (1 - endWave) * 0.5 : 0;

        // The light rides the head of the yellow line; once the path is
        // complete it keeps passing along it, softly.
        let at = -1;
        let strength = 1;

        if (shown > 0.003 && shown < 0.999) {
            at = shown;
        } else if (shown >= 0.999 && !still) {
            loop = (loop + dt / 5.5) % 1;

            if (loop < 0.78) {
                at = loop / 0.78;
                strength = 0.75;
            }
        }

        if (at >= 0) {
            const row =
                rows.find(
                    (entry) =>
                        at >= entry.from &&
                        at <= entry.from + entry.share + 1e-6,
                ) ?? lastRow;
            const u = clamp((at - row.from) / row.share);
            const near = Math.min(u * row.len, (1 - u) * row.len);
            const opacity =
                strength * (shown >= 0.999 ? smooth(clamp(near / 60)) : 1);

            head.position.copy(row.curve.getPointAt(u));
            head.scale.setScalar(
                headSize * (1 + (still ? 0 : 0.07 * Math.sin(t * 7))),
            );
            head.material.opacity = opacity;
            head.visible = true;

            tail.forEach((sprite, index) => {
                const behind = u - ((index + 1) * 6) / row.len;

                sprite.visible = behind > 0;

                if (!sprite.visible) {
                    return;
                }

                const fade = 1 - (index + 1) / (tail.length + 1);

                sprite.position.copy(row.curve.getPointAt(behind));
                sprite.scale.setScalar(tailSize * (0.45 + 0.55 * fade));
                sprite.material.opacity = opacity * fade * fade * 0.55;
            });

            // Sparks come off the light as it moves: more of them while
            // the visitor is driving it, a few while it passes by itself.
            if (!still && before >= 0) {
                const moved = Math.min(60, Math.abs(at - before) * total);

                owed += (moved / 15) * (shown >= 0.999 ? 0.3 : 1) * opacity;

                while (owed >= 1) {
                    owed -= 1;
                    shed(head.position);
                }
            }
        } else {
            head.visible = false;

            for (const sprite of tail) {
                sprite.visible = false;
            }
        }

        before = at;

        for (const spark of sparks) {
            if (spark.age >= spark.life) {
                spark.sprite.visible = false;
                continue;
            }

            spark.age += dt;
            spark.vy -= 90 * dt;
            spark.sprite.position.x += spark.vx * dt;
            spark.sprite.position.y += spark.vy * dt;
            spark.sprite.position.z += spark.vz * dt;

            const left = Math.max(0, 1 - spark.age / spark.life);

            spark.sprite.visible = true;
            spark.sprite.scale.setScalar(spark.size * (0.35 + 0.65 * left));
            spark.sprite.material.opacity = left * left;
        }

        // The whole path leans a little with the pointer, and the light on
        // it moves across, so its gloss shifts as the visitor does.
        tilt += (tiltTo - tilt) * ease(2.5);
        lean += (leanTo - lean) * ease(2.5);
        world.rotation.x = still ? 0 : tilt;
        sun.position.x = -0.5 + (still ? 0 : lean * 1.6);
        renderer.render(scene, camera);

        if (count !== reported) {
            reported = count;
            onProgress(count);
        }

        if (running && !still) {
            raf = requestAnimationFrame(frame);
        }
    }

    const start = () => {
        if (running) {
            return;
        }

        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
    };
    const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
    };
    /** Animate only while the steps are on, or close to, the screen. */
    const watch = () => {
        const area = box.getBoundingClientRect();

        if (area.bottom > -200 && area.top < window.innerHeight + 200) {
            start();

            return;
        }

        if (running && area.bottom <= -200) {
            shown = 1;
            frame(performance.now());
        }

        stop();
    };
    const point = (event: PointerEvent) => {
        tiltTo = (event.clientY / window.innerHeight - 0.5) * 0.16;
        leanTo = event.clientX / window.innerWidth - 0.5;
    };
    const lost = (event: Event) => {
        event.preventDefault();
        stop();
        onLost();
    };
    // Pointing at a step makes its ball jump and its rings spin up.
    const nudges = stops.map((entry) => () => {
        entry.since = 0;
        entry.kick = 1;
    });

    let gone = false;

    layout();

    const resize = new ResizeObserver(() => {
        layout();

        if (!running || still) {
            frame(performance.now());
        }
    });

    resize.observe(box);
    // The text can move once the fonts arrive, and the balls go with it.
    void document.fonts.ready.then(() => {
        if (!gone) {
            layout();
            frame(performance.now());
        }
    });

    window.addEventListener('scroll', watch, { passive: true });
    window.addEventListener('resize', watch);
    window.addEventListener('pointermove', point, { passive: true });
    canvas.addEventListener('webglcontextlost', lost);

    if (!still) {
        stops.forEach((entry, index) => {
            entry.el.addEventListener('pointerenter', nudges[index]);
        });
    }

    watch();
    frame(performance.now());

    return () => {
        gone = true;
        stop();
        resize.disconnect();
        window.removeEventListener('scroll', watch);
        window.removeEventListener('resize', watch);
        window.removeEventListener('pointermove', point);
        canvas.removeEventListener('webglcontextlost', lost);
        stops.forEach((entry, index) => {
            entry.el.removeEventListener('pointerenter', nudges[index]);
        });

        for (const row of rows) {
            row.base.geometry.dispose();
            row.lit.geometry.dispose();
            row.shade.geometry.dispose();
        }

        for (const entry of stops) {
            entry.ball.material.dispose();
            entry.ring.material.dispose();
            entry.orbit.material.dispose();
            entry.pulse.material.dispose();
            entry.shade.material.dispose();
        }

        for (const sprite of [head, ...tail, endShade]) {
            sprite.material.dispose();
        }

        for (const spark of sparks) {
            spark.sprite.material.dispose();
        }

        for (const item of [
            sphere,
            torus,
            hoop,
            disc,
            baseMaterial,
            litMaterial,
            shadeMaterial,
            end.material,
            endPulse.material,
            glowTexture,
            sparkTexture,
            blobTexture,
            bandTexture,
            room,
        ]) {
            item.dispose();
        }

        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
    };
}
