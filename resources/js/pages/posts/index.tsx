import { Head, Link, router } from '@inertiajs/react';
import { Copy, ExternalLink, Plus, Star, Trash2 } from 'lucide-react';
import {
    AdminPage,
    ConfirmDelete,
    Empty,
    Pager,
    SearchBox,
    State,
    Table,
    Tabs,
    visit,
} from '@/components/admin/parts';
import type { Paginated } from '@/components/admin/parts';
import { Button } from '@/components/ui/button';
import { when, words } from '@/lib/admin';

const URL = '/dashboard/posts';

type PostRow = {
    id: number;
    slug: string;
    title: string;
    type: string;
    topic: string | null;
    cover: string | null;
    featured: boolean;
    /** Whether it has been translated in full. */
    arabic: boolean;
    state: 'live' | 'scheduled' | 'draft';
    date: string | null;
};

export default function PostsIndex({
    posts,
    filters,
}: {
    posts: Paginated<PostRow>;
    filters: { q: string; show: string | null };
}) {
    return (
        <AdminPage
            title="News & blog"
            description="The posts on the website's news and blog page."
            actions={
                <Button asChild>
                    <Link href={`${URL}/create`}>
                        <Plus aria-hidden="true" />
                        Write a post
                    </Link>
                </Button>
            }
        >
            <Head title="News & blog" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs
                    label="Show"
                    value={filters.show}
                    onChange={(show) => visit(URL, { ...filters, show })}
                    items={[
                        { value: null, label: 'All' },
                        { value: 'live', label: 'Live' },
                        { value: 'scheduled', label: 'Scheduled' },
                        { value: 'draft', label: 'Drafts' },
                    ]}
                />
                <SearchBox
                    value={filters.q}
                    placeholder="Search titles"
                    onSearch={(q) => visit(URL, { ...filters, q })}
                />
            </div>

            {posts.data.length === 0 ? (
                <Empty>
                    {filters.q || filters.show
                        ? 'No posts match this.'
                        : 'No posts yet. Write the first one.'}
                </Empty>
            ) : (
                <Table headings={['Post', 'Languages', 'Date', 'Status', '']}>
                    {posts.data.map((post) => (
                        <tr key={post.id}>
                            <td>
                                <div className="flex items-center gap-4">
                                    {post.cover ? (
                                        <img
                                            src={`${post.cover}-960.webp`}
                                            alt=""
                                            loading="lazy"
                                            className="h-12 w-20 shrink-0 rounded-md object-cover"
                                        />
                                    ) : (
                                        <span className="h-12 w-20 shrink-0 rounded-md bg-muted" />
                                    )}
                                    <div>
                                        <Link
                                            href={`${URL}/${post.id}/edit`}
                                            className="font-medium underline-offset-4 hover:underline"
                                        >
                                            {post.title}
                                        </Link>
                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                            {words(post.type)}
                                            {post.topic &&
                                                ` · ${words(post.topic)}`}
                                            {post.featured && (
                                                <span className="flex items-center gap-1">
                                                    ·
                                                    <Star
                                                        className="size-3.5 fill-brand text-brand"
                                                        aria-hidden="true"
                                                    />
                                                    Cover story
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="whitespace-nowrap text-muted-foreground">
                                {post.arabic ? 'English, Arabic' : 'English'}
                            </td>
                            <td className="whitespace-nowrap text-muted-foreground">
                                {when(post.date)}
                            </td>
                            <td>
                                <State value={post.state} />
                            </td>
                            <td>
                                <div className="flex justify-end">
                                    {post.state === 'live' && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            asChild
                                        >
                                            <a
                                                href={`/blog/${post.slug}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                aria-label={`View “${post.title}” on the site`}
                                                title="View on the site"
                                            >
                                                <ExternalLink aria-hidden="true" />
                                            </a>
                                        </Button>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Copy “${post.title}”`}
                                        title="Copy to a new draft"
                                        onClick={() =>
                                            router.post(
                                                `${URL}/${post.id}/duplicate`,
                                            )
                                        }
                                    >
                                        <Copy aria-hidden="true" />
                                    </Button>
                                    <ConfirmDelete
                                        url={`${URL}/${post.id}`}
                                        title="Delete this post?"
                                        body={`“${post.title}” is removed from the site for good.`}
                                    >
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Delete “${post.title}”`}
                                            title="Delete"
                                        >
                                            <Trash2 aria-hidden="true" />
                                        </Button>
                                    </ConfirmDelete>
                                </div>
                            </td>
                        </tr>
                    ))}
                </Table>
            )}
            <Pager pages={posts} />
        </AdminPage>
    );
}

PostsIndex.layout = {
    breadcrumbs: [{ title: 'News & blog', href: URL }],
};
