/** Helpers shared by the admin's pages. */

/** "mobile-cranes" as it is read: "Mobile cranes". */
export const words = (slug: string): string =>
    slug.replace(/-/g, ' ').replace(/^\w/, (letter) => letter.toUpperCase());

/** "abu-dhabi" as a place is written: "Abu Dhabi". */
export const place = (slug: string): string =>
    slug.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

/** A moment in Dubai time: "27 Dec 2026, 14:05". */
export const when = (iso: string | null): string =>
    iso
        ? new Date(iso).toLocaleString('en-GB', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: 'Asia/Dubai',
          })
        : '—';

export const tel = (phone: string): string =>
    `tel:${phone.replace(/[^\d+]/g, '')}`;

/** WhatsApp needs the country code; a number typed without one is local. */
export const whatsapp = (phone: string): string => {
    const digits = phone.replace(/\D/g, '').replace(/^00/, '');

    return `https://wa.me/${digits.startsWith('0') ? `971${digits.slice(1)}` : digits}`;
};

/** Posts to the admin and reads the answer, or throws what went wrong. */
export async function post<T>(
    url: string,
    body: FormData | Record<string, unknown>,
): Promise<T> {
    const token = document.cookie
        .split('; ')
        .find((pair) => pair.startsWith('XSRF-TOKEN='))
        ?.slice('XSRF-TOKEN='.length);
    const isForm = body instanceof FormData;
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'X-XSRF-TOKEN': decodeURIComponent(token ?? ''),
            ...(isForm ? {} : { 'Content-Type': 'application/json' }),
        },
        body: isForm ? body : JSON.stringify(body),
    });
    const answer = (await response.json().catch(() => null)) as
        | (T & { message?: string })
        | null;

    if (!response.ok || answer === null) {
        throw new Error(
            answer?.message ?? 'Something went wrong. Please try again.',
        );
    }

    return answer;
}

/**
 * Makes a photo ready to upload: turned the right way up and no wider than
 * the site needs, so a large one from a phone still goes through.
 */
export async function shrink(file: File): Promise<File> {
    try {
        const image = await createImageBitmap(file);
        const width = Math.min(2400, image.width);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = Math.round((image.height * width) / image.width);
        canvas
            .getContext('2d')
            ?.drawImage(image, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise<Blob | null>((done) => {
            canvas.toBlob(done, 'image/webp', 0.9);
        });

        return blob ? new File([blob], file.name, { type: blob.type }) : file;
    } catch {
        // Not a picture this browser can read: the server will say so.
        return file;
    }
}

/** Every machine a request asks for: "Mobile cranes, Forklifts". */
export const machinesOf = (quote: {
    equipment: string;
    more_equipment: string[] | null;
}): string =>
    [quote.equipment, ...(quote.more_equipment ?? [])].map(words).join(', ');
