import {
    ArticleBody,
    ArticleCover,
    ArticleHero,
    ArticleMore,
} from '@/components/site/sections/blog';
import { SiteHead } from '@/components/site/site-head';
import type { Article, PostCard } from '@/site/content/blog';

/**
 * One news item or blog article: its heading on charcoal, its picture
 * across the page, then the article with its key points above it and a
 * rail beside it that follows the reading, and other posts to go on to.
 */
export default function BlogShow({
    post,
    more,
    url,
}: {
    post: Article;
    more: PostCard[];
    /** The page's full address, for the share links. */
    url: string;
}) {
    return (
        <div>
            <SiteHead
                title={post.title}
                description={post.excerpt}
                image={post.cover ? `${post.cover}-1920.webp` : undefined}
                article
            />
            <ArticleHero post={post} />
            <ArticleCover post={post} />
            <ArticleBody key={post.id} post={post} url={url} />
            <ArticleMore posts={more} />
        </div>
    );
}
