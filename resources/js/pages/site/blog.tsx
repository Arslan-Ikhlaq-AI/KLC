import { BlogBoard, BlogHero } from '@/components/site/sections/blog';
import type { PostFilters, PostPage } from '@/components/site/sections/blog';
import { Contact } from '@/components/site/sections/bottom';
import { SiteHead } from '@/components/site/site-head';
import type { PostCard, PostType } from '@/site/content/blog';
import { useLocale } from '@/site/i18n';

/**
 * The news and blog page, laid out as a front page: the heading on a short
 * band of charcoal, the cover story beside it with its picture large, then
 * the other posts in a grid. The bar over the grid narrows it to news or
 * to blog articles and searches it. The posts come from the database
 * (PostController), so new ones appear here as they are published.
 */
export default function Blog({
    lead,
    posts,
    filters,
    counts,
}: {
    /** The cover story: a featured post, or the newest. */
    lead: PostCard | null;
    posts: PostPage;
    filters: PostFilters;
    counts: Record<'all' | PostType, number>;
}) {
    const { t } = useLocale();

    return (
        <div>
            <SiteHead title={t.meta.blog} description={t.blog.intro} />
            <BlogHero lead={lead} />
            <BlogBoard
                covered={lead !== null}
                posts={posts}
                filters={filters}
                counts={counts}
            />
            <Contact />
        </div>
    );
}
