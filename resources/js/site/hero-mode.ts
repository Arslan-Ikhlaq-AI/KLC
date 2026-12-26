/**
 * Which top the home page opens on.
 *
 *   'reel'   a dark full-screen picture like a film, played by the scroll
 *            and resting on its first frame: a crane on the right, its
 *            words on the left, the menu clear over it (hero-reel.tsx)
 *   'crane'  the cranes on a light stage, changed by the scroll
 *            (hero-crane.tsx)
 *   'film'   the full-screen film (hero.tsx), as before
 *
 * The header reads this too: over the light stage its text is dark.
 * To change the opening, change this one word.
 */
export const HOME_HERO = 'reel' as 'reel' | 'crane' | 'film';
