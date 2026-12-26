#!/usr/bin/env node
/**
 * Generates a take of the home page hero film with the Runway API: one
 * 15-second, four-shot, silent 16:9 video.
 *
 *   node scripts/hero-film.mjs --dry-run        show the request and its cost, send nothing
 *   node scripts/hero-film.mjs                  1080p take (180 credits)
 *   node scripts/hero-film.mjs --4k             4K take (645 credits)
 *   node scripts/hero-film.mjs --resume <id>    fetch a take that was already started
 *
 * Needs RUNWAYML_API_SECRET in the environment or in .env. Every run without
 * --dry-run or --resume spends credits. Raw takes land in storage/app/hero-film/;
 * the site's own files (public/media/video/hero-*.mp4) are cut from a chosen take.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'storage/app/hero-film');
const API = 'https://api.dev.runwayml.com/v1';
const API_VERSION = '2024-11-06';

/** Credits per second of output, from the Runway pricing page (1 credit = $0.01). */
const MODELS = {
    hd: { model: 'kling3.0_pro', ratio: '1920:1080', creditsPerSecond: 12 },
    '4k': { model: 'kling3.0_4k', ratio: '3840:2160', creditsPerSecond: 43 },
};

/** The look shared by every shot. */
const STYLE = [
    'Photorealistic premium corporate commercial for an international crane and heavy equipment rental company.',
    'Real location footage look, cinema camera, natural early-morning sunlight, long realistic shadows, light dust haze, restrained professional colour grade.',
    'Smooth, steady camera movement.',
    'Heavy machinery moves slowly and with real weight: taut steel cables, steady hydraulics, rigid booms, no wobble, no morphing.',
    'Cranes are plain unbranded yellow.',
    'Composition weighted to the right of the frame; the left third stays darker and uncluttered, in deep shadow or plain sky.',
    'No text, captions, subtitles, logos, brand names, signage or watermarks anywhere.',
].join(' ');

/** The four shots, in order. Each prompt may be at most 512 characters. */
const SHOTS = [
    {
        seconds: 4,
        prompt: 'Wide cinematic aerial drone shot gliding slowly forward over a massive construction site in the early morning. Several large yellow mobile cranes with long booms are at work on the right side of the frame. Golden low sunlight, long shadows, light dust haze. The left third of the frame is darker and uncluttered: shadowed ground and plain sky. Photorealistic, natural colour, no text or logos.',
    },
    {
        seconds: 4,
        prompt: 'Low-angle close-up of a giant all-terrain mobile crane lifting a massive steel structure. The telescopic boom extends slowly, hydraulic cylinders move, steel cables are taut under tension, the hook block and load rise steadily. Crane and load on the right of the frame, dark shadowed background on the left. Early morning sunlight, real weight and physics, slow steady push-in. Photorealistic, no text or logos.',
    },
    {
        seconds: 4,
        prompt: 'Dramatic wide-angle shot of a large lattice-boom crawler crane working beside excavators and heavy trucks on a major infrastructure project, a bridge under construction. The machines move slowly and realistically. Subject on the right of the frame, the left third in deeper shadow under open sky. Early morning sunlight, dust in the air, smooth slow tracking move. Photorealistic, no text or logos.',
    },
    {
        seconds: 3,
        prompt: 'Cinematic drone shot rising and pulling back to reveal many cranes working across a huge construction site that stretches to the horizon. Early morning golden light, long shadows, light haze. Cranes on the right and centre, the left third of the frame darker and calm. Smooth steady motion. Photorealistic, natural colour, no text or logos.',
    },
];

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const preset = args.includes('--4k') ? MODELS['4k'] : MODELS.hd;
const resumeAt = args.indexOf('--resume');
const resumeId = resumeAt === -1 ? null : args[resumeAt + 1];

function buildRequest() {
    const duration = SHOTS.reduce((total, shot) => total + shot.seconds, 0);

    for (const [index, shot] of SHOTS.entries()) {
        if (shot.prompt.length > 512) {
            throw new Error(
                `Shot ${index + 1} is ${shot.prompt.length} characters; the limit is 512.`,
            );
        }
    }

    if (STYLE.length > 2500) {
        throw new Error(
            `STYLE is ${STYLE.length} characters; the limit is 2500.`,
        );
    }

    if (duration < 3 || duration > 15) {
        throw new Error(
            `The shots add up to ${duration} s; the model takes 3 to 15.`,
        );
    }

    return {
        model: preset.model,
        ratio: preset.ratio,
        duration,
        audio: false,
        promptText: STYLE,
        providerSettings: {
            shotType: 'customize',
            multiPrompt: SHOTS.map((shot) => ({
                prompt: shot.prompt,
                duration: shot.seconds,
            })),
        },
    };
}

/** The API secret, from the environment or from the project's .env. */
async function readSecret() {
    if (process.env.RUNWAYML_API_SECRET) {
        return process.env.RUNWAYML_API_SECRET;
    }

    const env = await readFile(path.join(ROOT, '.env'), 'utf8').catch(() => '');
    const line = env.match(/^\s*RUNWAYML_API_SECRET\s*=\s*(.*)$/m);
    const value = line?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');

    if (!value) {
        throw new Error(
            'RUNWAYML_API_SECRET is not set. Add it to .env (RUNWAYML_API_SECRET=...) and run again.',
        );
    }

    return value;
}

async function call(secret, method, route, body) {
    const response = await fetch(`${API}${route}`, {
        method,
        headers: {
            Authorization: `Bearer ${secret}`,
            'X-Runway-Version': API_VERSION,
            ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();

    if (!response.ok) {
        throw new Error(
            `Runway answered ${response.status} to ${method} ${route}: ${text}`,
        );
    }

    return JSON.parse(text);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Wait for the task, then save its video. Returns the saved path. */
async function collect(secret, id) {
    const deadline = Date.now() + 45 * 60 * 1000;
    let last = '';

    for (;;) {
        const task = await call(secret, 'GET', `/tasks/${id}`);
        const line =
            task.status +
            (typeof task.progress === 'number'
                ? ` ${Math.round(task.progress * 100)}%`
                : '');

        if (line !== last) {
            console.log(`  ${line}`);
            last = line;
        }

        if (task.status === 'SUCCEEDED') {
            const url = task.output?.[0];

            if (!url) {
                throw new Error(`Task ${id} succeeded without an output URL.`);
            }

            const video = await fetch(url);

            if (!video.ok) {
                throw new Error(
                    `Downloading the take failed with ${video.status}.`,
                );
            }

            const stamp = new Date()
                .toISOString()
                .replace(/[-:]/g, '')
                .slice(0, 15);
            const file = path.join(
                OUT_DIR,
                `take-${stamp}-${id.slice(0, 8)}.mp4`,
            );

            await writeFile(file, Buffer.from(await video.arrayBuffer()));
            console.log(`Saved ${file}`);

            if (task.cost?.credits !== undefined) {
                console.log(`Charged ${task.cost.credits} credits.`);
            }

            return file;
        }

        if (task.status === 'FAILED' || task.status === 'CANCELLED') {
            throw new Error(
                `Task ${id} ${task.status}: ${task.failure ?? 'no reason given'}` +
                    (task.failureCode ? ` (${task.failureCode})` : ''),
            );
        }

        if (Date.now() > deadline) {
            throw new Error(
                `Task ${id} is still ${task.status} after 45 minutes. Fetch it later with --resume ${id}.`,
            );
        }

        await sleep(8000);
    }
}

async function main() {
    const request = buildRequest();
    const credits = request.duration * preset.creditsPerSecond;

    if (dryRun) {
        console.log(JSON.stringify(request, null, 2));
        console.log(
            `\n${request.model}, ${request.ratio}, ${request.duration} s, no audio: ` +
                `${credits} credits (about $${(credits / 100).toFixed(2)}). Nothing was sent.`,
        );

        return;
    }

    const secret = await readSecret();

    await mkdir(OUT_DIR, { recursive: true });

    if (resumeId) {
        console.log(`Fetching task ${resumeId}`);
        await collect(secret, resumeId);

        return;
    }

    console.log(
        `Starting a ${request.model} take (${credits} credits expected)`,
    );

    const task = await call(secret, 'POST', '/text_to_video', request);

    // Keep the id on disk first: the take is paid for even if this run dies.
    await writeFile(path.join(OUT_DIR, 'last-task.txt'), `${task.id}\n`);
    console.log(
        `Task ${task.id}, up to ${task.estimatedCost?.credits ?? credits} credits`,
    );

    await collect(secret, task.id);
}

main().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
