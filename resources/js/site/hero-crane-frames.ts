/**
 * The film frames of the home page's opening, in public/media/hero-crane:
 * how many each filmed crane has (a: driving past, b: set up), and the
 * two widths they are kept at. Written to match what pack.mjs produced
 * (storage/app/hero-film/crane-hero).
 */
export const FRAMES = { a: 37, b: 35, large: 1400, small: 760 };

/**
 * The same for the self-playing opening (hero-reel.tsx), in
 * public/media/hero-reel: the turn has every frame at the large width
 * and every second one at the small width.
 */
export const REEL = {
    a: 73,
    b: 35,
    smallCount: { a: 37, b: 35 },
    large: 1280,
    small: 720,
};
