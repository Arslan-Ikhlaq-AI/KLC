/**
 * The films on the home page.
 *
 * To use your own footage, replace the files under public/media/video and
 * keep the names below (or change the names here):
 *
 *   desktop  1920x1080 MP4 (H.264), muted, ideally under ~20 MB
 *   mobile   1280x720 MP4 for phones
 *   poster   a still from the film; it shows while the film loads
 */
export type Film = {
    desktop: string;
    mobile: string;
    poster: string;
    /**
     * Seconds into the film where its own closing card begins, if it has
     * one. From there to the end the words over the film step aside.
     */
    card?: number;
};

/**
 * Background film behind the headline at the top of the home page.
 *
 * This is the KLC crane film: eleven shots, then a white closing card with
 * the logo, which starts at `card` seconds. The phone file is cut taller
 * (4:5) and framed on the crane in each shot.
 *
 * The earlier loops are still in the folder. To go back to the daylight one,
 * use hero-day-1080.mp4, hero-day-720.mp4 and hero-day-poster.webp here and
 * remove `card`.
 */
export const heroFilm: Film = {
    desktop: '/media/video/hero-klc-1080.mp4',
    mobile: '/media/video/hero-klc-720.mp4',
    poster: '/media/video/hero-klc-poster.webp',
    card: 28.8,
};

/**
 * The framed film in chapter I: the longer, seven-shot edit. The hero plays
 * its own 15-second loop. To show one film in both places again, set this to
 * `heroFilm`.
 */
export const showreel: Film = {
    desktop: '/media/video/film-1080.mp4',
    mobile: '/media/video/film-720.mp4',
    poster: '/media/video/film-poster.webp',
};

/** The right file for the screen the visitor is on. */
export function pickFilm(film: Film): string {
    return window.matchMedia('(min-width: 768px)').matches
        ? film.desktop
        : film.mobile;
}
