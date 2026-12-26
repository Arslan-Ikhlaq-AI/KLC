import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ArticleEditor } from '@/components/admin/article-editor';
import {
    AdminPage,
    Choice,
    ConfirmDelete,
    Field,
    Panel,
    State,
    Tabs,
    Textarea,
} from '@/components/admin/parts';
import { PicturePicker } from '@/components/admin/picture-picker';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { words } from '@/lib/admin';

const URL = '/dashboard/posts';

type Post = {
    id: number;
    type: string;
    slug: string;
    topic: string | null;
    title: string;
    title_ar: string | null;
    excerpt: string;
    excerpt_ar: string | null;
    points: string[];
    points_ar: string[];
    body: string;
    body_ar: string | null;
    cover: string | null;
    cover_alt: string | null;
    cover_alt_ar: string | null;
    cover_focus: string | null;
    author: string | null;
    author_ar: string | null;
    is_featured: boolean;
    status: 'draft' | 'published';
    /** In Dubai time, as a date field takes it. */
    published_at: string | null;
    state: 'live' | 'scheduled' | 'draft';
};

/** What the form starts from: the saved post, or an empty one. */
const values = (post: Post | null) => ({
    type: post?.type ?? 'blog',
    slug: post?.slug ?? '',
    topic: post?.topic ?? '',
    title: post?.title ?? '',
    title_ar: post?.title_ar ?? '',
    excerpt: post?.excerpt ?? '',
    excerpt_ar: post?.excerpt_ar ?? '',
    points: (post?.points ?? []).join('\n'),
    points_ar: (post?.points_ar ?? []).join('\n'),
    body: post?.body ?? '',
    body_ar: post?.body_ar ?? '',
    cover: post?.cover ?? '',
    cover_alt: post?.cover_alt ?? '',
    cover_alt_ar: post?.cover_alt_ar ?? '',
    cover_focus: post?.cover_focus ?? '',
    author: post ? (post.author ?? '') : 'KLC',
    author_ar: post ? (post.author_ar ?? '') : 'KLC',
    is_featured: post?.is_featured ?? false,
    published_at: post?.published_at ?? '',
});

type Values = ReturnType<typeof values>;
type TextKey = Exclude<keyof Values, 'is_featured'>;

const slugOf = (title: string) =>
    title
        .normalize('NFKD')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100)
        .replace(/-+$/, '');

type Props = {
    post: Post | null;
    types: string[];
    topics: string[];
    library: string[];
};

/** Each post has a form of its own, so one never shows another's words. */
export default function PostFormPage(props: Props) {
    return <PostForm key={props.post?.id ?? 'new'} {...props} />;
}

function PostForm({ post, types, topics, library }: Props) {
    const form = useForm(values(post));
    const { data, setData } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const [language, setLanguage] = useState<string | null>('en');
    const [pictures, setPictures] = useState(library);
    const saving = useRef(false);
    const arabic = language === 'ar';
    // The English field, or its Arabic twin.
    const own = (key: string) => (arabic ? `${key}_ar` : key) as TextKey;

    // Leaving with unsaved words asks first.
    useEffect(() => {
        if (!form.isDirty) {
            return;
        }

        const leave = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener('beforeunload', leave);
        const stop = router.on('before', (event) => {
            const { visit } = event.detail;

            if (saving.current || visit.prefetch || visit.method !== 'get') {
                return;
            }

            return window.confirm('Leave without saving your changes?');
        });

        return () => {
            window.removeEventListener('beforeunload', leave);
            stop();
        };
    }, [form.isDirty]);

    const save = (status: 'draft' | 'published') => {
        const lines = (text: string) =>
            text
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean);

        form.transform((now) => ({
            ...now,
            points: lines(now.points),
            points_ar: lines(now.points_ar),
            status,
        }));
        saving.current = true;
        form.submit(post ? 'put' : 'post', post ? `${URL}/${post.id}` : URL, {
            preserveScroll: true,
            onSuccess: (page) => {
                // The server fills in the date a post went out.
                const saved = values(page.props.post as Post);
                form.setDefaults(saved);
                setData(saved);
            },
            onError: (found) => {
                // Show the language the first problem is in.
                const keys = Object.keys(found);

                if (
                    keys.some((key) =>
                        /^(title|excerpt|points|body)(\.|$)/.test(key),
                    )
                ) {
                    setLanguage('en');
                } else if (keys.some((key) => key.includes('_ar'))) {
                    setLanguage('ar');
                }
            },
            onFinish: () => {
                saving.current = false;
            },
        });
    };

    const text = (key: TextKey) => ({
        id: key,
        value: data[key],
        'aria-invalid': errors[key] ? true : undefined,
        onChange: (event: { target: { value: string } }) =>
            setData(key, event.target.value),
    });

    const setTitle = (title: string) =>
        setData((now) => ({
            ...now,
            title,
            // A new post's address follows its title until it is changed.
            slug:
                !post && now.slug === slugOf(now.title)
                    ? slugOf(title)
                    : now.slug,
        }));

    // Dubai is four hours ahead of UTC all year.
    const later =
        data.published_at !== '' &&
        new Date(`${data.published_at}:00+04:00`).getTime() > Date.now();
    const [focusX, focusY] = (data.cover_focus || '50% 50%').split(' ');
    const published = post?.status === 'published';
    const pointError = Object.entries(errors).find(([key]) =>
        key.startsWith(own('points')),
    )?.[1];
    const translated = [data.title_ar, data.excerpt_ar, data.body_ar];

    return (
        <AdminPage
            title={post ? 'Edit post' : 'Write a post'}
            actions={
                <>
                    {post?.state === 'live' && (
                        <Button variant="ghost" asChild>
                            <a
                                href={`/blog/${post.slug}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <ExternalLink aria-hidden="true" />
                                View
                            </a>
                        </Button>
                    )}
                    <Button
                        variant="outline"
                        disabled={form.processing}
                        onClick={() => save('draft')}
                    >
                        {published ? 'Take off the site' : 'Save draft'}
                    </Button>
                    <Button
                        disabled={form.processing}
                        onClick={() => save('published')}
                    >
                        {later
                            ? published
                                ? 'Save'
                                : 'Schedule'
                            : published
                              ? 'Save changes'
                              : 'Publish'}
                    </Button>
                </>
            }
        >
            <Head title={post ? post.title : 'Write a post'} />

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                <Panel>
                    <div className="mb-5 flex flex-wrap items-center gap-3">
                        <Tabs
                            label="Language"
                            value={language}
                            onChange={setLanguage}
                            items={[
                                { value: 'en', label: 'English' },
                                { value: 'ar', label: 'Arabic' },
                            ]}
                        />
                        {arabic && !translated.every(Boolean) && (
                            <p className="text-sm text-muted-foreground">
                                Optional. Arabic visitors see the English post
                                until the title, summary and article are all
                                translated.
                            </p>
                        )}
                    </div>

                    <div className="grid gap-5">
                        <Field
                            id={own('title')}
                            label="Title"
                            error={errors[own('title')]}
                        >
                            <Input
                                {...text(own('title'))}
                                {...(arabic
                                    ? {}
                                    : {
                                          onChange: (event) =>
                                              setTitle(event.target.value),
                                      })}
                                dir={arabic ? 'rtl' : 'ltr'}
                                className="h-11 text-lg font-medium md:text-lg"
                            />
                        </Field>
                        <Field
                            id={own('excerpt')}
                            label="Summary"
                            hint="One or two sentences, shown on the cards and under the title."
                            error={errors[own('excerpt')]}
                        >
                            <Textarea
                                {...text(own('excerpt'))}
                                dir={arabic ? 'rtl' : 'ltr'}
                                rows={2}
                                maxLength={600}
                            />
                        </Field>
                        <Field
                            id={own('points')}
                            label="Key points"
                            hint="Optional. One on each line, up to eight, shown as “In short” above the article."
                            error={pointError}
                        >
                            <Textarea
                                {...text(own('points'))}
                                dir={arabic ? 'rtl' : 'ltr'}
                                rows={4}
                            />
                        </Field>
                        <ArticleEditor
                            key={own('body')}
                            id={own('body')}
                            label="Article"
                            dir={arabic ? 'rtl' : 'ltr'}
                            value={data[own('body')]}
                            error={errors[own('body')]}
                            library={pictures}
                            onAddPicture={(path) =>
                                setPictures((now) => [path, ...now])
                            }
                            onChange={(value) => setData(own('body'), value)}
                        />
                    </div>
                </Panel>

                <div className="grid gap-6">
                    <Panel title="Publishing">
                        <div className="grid gap-4">
                            <div className="flex items-center gap-2 text-sm">
                                <State value={post?.state ?? 'draft'} />
                                {form.isDirty && (
                                    <span className="text-muted-foreground">
                                        Unsaved changes
                                    </span>
                                )}
                            </div>
                            <Field
                                id="published_at"
                                label="Date and time (Dubai)"
                                hint="Empty means now. A later date holds the post back until then."
                                error={errors.published_at}
                            >
                                <Input
                                    {...text('published_at')}
                                    type="datetime-local"
                                />
                            </Field>
                            <div className="grid grid-cols-2 gap-3">
                                <Field
                                    id="type"
                                    label="Type"
                                    error={errors.type}
                                >
                                    <Choice {...text('type')}>
                                        {types.map((type) => (
                                            <option key={type} value={type}>
                                                {words(type)}
                                            </option>
                                        ))}
                                    </Choice>
                                </Field>
                                <Field
                                    id="topic"
                                    label="Topic"
                                    error={errors.topic}
                                >
                                    <Choice {...text('topic')}>
                                        <option value="">None</option>
                                        {topics.map((topic) => (
                                            <option key={topic} value={topic}>
                                                {words(topic)}
                                            </option>
                                        ))}
                                    </Choice>
                                </Field>
                            </div>
                            <div className="flex items-start gap-3">
                                <Checkbox
                                    id="is_featured"
                                    className="mt-0.5"
                                    checked={data.is_featured}
                                    onCheckedChange={(on) =>
                                        setData('is_featured', on === true)
                                    }
                                />
                                <div className="grid gap-1">
                                    <Label htmlFor="is_featured">
                                        Cover story
                                    </Label>
                                    <p className="text-xs text-muted-foreground">
                                        Leads the news page, in place of the
                                        current one.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Panel>

                    <Panel title="Cover picture">
                        <div className="grid gap-4">
                            {data.cover && (
                                <div className="grid gap-2">
                                    <button
                                        type="button"
                                        className="relative cursor-crosshair overflow-hidden rounded-md"
                                        aria-label="Set the point of the picture to keep in view"
                                        onClick={(event) => {
                                            const box =
                                                event.currentTarget.getBoundingClientRect();
                                            const at = (
                                                from: number,
                                                size: number,
                                            ) =>
                                                `${Math.min(100, Math.max(0, Math.round((from / size) * 100)))}%`;

                                            // A key press has no place on it.
                                            if (event.detail > 0) {
                                                setData(
                                                    'cover_focus',
                                                    `${at(event.clientX - box.left, box.width)} ${at(event.clientY - box.top, box.height)}`,
                                                );
                                            }
                                        }}
                                    >
                                        <img
                                            src={`${data.cover}-960.webp`}
                                            alt=""
                                            className="w-full"
                                        />
                                        <span
                                            className="pointer-events-none absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand/70 shadow-md"
                                            style={{
                                                left: focusX,
                                                top: focusY,
                                            }}
                                        />
                                    </button>
                                    <p className="text-xs text-muted-foreground">
                                        Click the part that must stay in view
                                        when the picture is cropped.
                                    </p>
                                </div>
                            )}
                            <div className="flex flex-wrap gap-2">
                                <PicturePicker
                                    library={pictures}
                                    onAdd={(path) =>
                                        setPictures((now) => [path, ...now])
                                    }
                                    onPick={(path) =>
                                        setData((now) => ({
                                            ...now,
                                            cover: path,
                                            cover_focus: '',
                                        }))
                                    }
                                />
                                {data.cover && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setData('cover', '')}
                                    >
                                        Remove
                                    </Button>
                                )}
                            </div>
                            {data.cover && (
                                <Field
                                    id={own('cover_alt')}
                                    label={`What it shows (${arabic ? 'Arabic' : 'English'})`}
                                    hint="Read out to people who cannot see it."
                                    error={errors[own('cover_alt')]}
                                >
                                    <Input
                                        {...text(own('cover_alt'))}
                                        dir={arabic ? 'rtl' : 'ltr'}
                                    />
                                </Field>
                            )}
                        </div>
                    </Panel>

                    <Panel title="Details">
                        <div className="grid gap-4">
                            <Field
                                id={own('author')}
                                label={`Author (${arabic ? 'Arabic' : 'English'})`}
                                error={errors[own('author')]}
                            >
                                <Input
                                    {...text(own('author'))}
                                    dir={arabic ? 'rtl' : 'ltr'}
                                />
                            </Field>
                            <Field
                                id="slug"
                                label="Web address"
                                hint={
                                    published
                                        ? 'Changing this breaks links people have already shared.'
                                        : `/blog/${data.slug || '…'}`
                                }
                                error={errors.slug}
                            >
                                <Input {...text('slug')} />
                            </Field>
                        </div>
                    </Panel>

                    {post && (
                        <ConfirmDelete
                            url={`${URL}/${post.id}`}
                            title="Delete this post?"
                            body={`“${post.title}” is removed from the site for good.`}
                        >
                            <Button
                                variant="ghost"
                                size="sm"
                                className="w-fit text-muted-foreground"
                            >
                                <Trash2 aria-hidden="true" />
                                Delete this post
                            </Button>
                        </ConfirmDelete>
                    )}
                </div>
            </div>
        </AdminPage>
    );
}

PostFormPage.layout = {
    breadcrumbs: [
        { title: 'News & blog', href: URL },
        { title: 'Post', href: '#' },
    ],
};
