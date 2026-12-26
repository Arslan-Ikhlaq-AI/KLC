import { Head } from '@inertiajs/react';
import { useLocale } from '@/site/i18n';

/** Title, description and social card for a public page. */
export function SiteHead({
    title,
    description,
    image = '/media/brand/klc-social-card.png',
    article = false,
}: {
    title: string;
    description?: string;
    /** The picture shown when the page is shared. */
    image?: string;
    /** A news item or blog article, not a page of the site. */
    article?: boolean;
}) {
    const { t, locale } = useLocale();
    const summary = description ?? t.meta.description;

    return (
        <Head title={title}>
            <meta head-key="description" name="description" content={summary} />
            <meta
                head-key="og:title"
                property="og:title"
                content={`${title} - KLC`}
            />
            <meta
                head-key="og:description"
                property="og:description"
                content={summary}
            />
            <meta
                head-key="og:type"
                property="og:type"
                content={article ? 'article' : 'website'}
            />
            <meta head-key="og:image" property="og:image" content={image} />
            <meta
                head-key="og:locale"
                property="og:locale"
                content={locale === 'ar' ? 'ar_AE' : 'en_AE'}
            />
            <meta head-key="theme-color" name="theme-color" content="#1f2428" />
        </Head>
    );
}
