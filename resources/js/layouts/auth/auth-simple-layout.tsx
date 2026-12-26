import '@fontsource-variable/urbanist/wght.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';

import { Link } from '@inertiajs/react';
import { KlcEmblem } from '@/components/klc-logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

/** Signing in: one calm column beside a framed picture of a KLC crane. */
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh grid-rows-[auto_1fr] bg-background p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-1">
            <img
                src="/media/img/lease-crane-near-1280.webp"
                alt=""
                className="h-36 w-full rounded-2xl object-cover object-[45%_50%] sm:h-52 lg:sticky lg:top-4 lg:order-last lg:h-[calc(100svh-2rem)] lg:rounded-3xl"
            />
            <div className="mx-auto flex w-full max-w-[25rem] flex-col justify-start px-3 py-9 lg:justify-center">
                <Link href={home()} className="w-fit rounded-md">
                    <KlcEmblem
                        label="KLC, back to the website"
                        className="h-20 text-ink lg:h-24 dark:text-white"
                    />
                </Link>
                <h1 className="mt-8 font-display text-[2.1rem] leading-tight font-bold tracking-tight lg:mt-10">
                    {title}
                </h1>
                <p className="mt-1.5 mb-8 text-[0.95rem] text-muted-foreground">
                    {description}
                </p>
                {/* Every form here gets the same roomy fields and button. */}
                <div className="[&_[data-slot=button]]:h-12 [&_[data-slot=button]]:text-base [&_[data-slot=input]]:h-12 [&_[data-slot=input]]:px-4 [&_[data-slot=input]]:text-base">
                    {children}
                </div>
            </div>
        </div>
    );
}
