import '@fontsource/poppins/400.css';
import '@fontsource/poppins/600.css';

import {
    Bold,
    Heading2,
    Heading3,
    Image,
    Italic,
    Link,
    List,
    ListOrdered,
    Quote,
    Table,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Tabs, Textarea } from '@/components/admin/parts';
import { PicturePicker } from '@/components/admin/picture-picker';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { post } from '@/lib/admin';

/**
 * Where an article is written. The buttons put in the marks for headings,
 * lists and so on; the preview shows it as the website will.
 */
export function ArticleEditor({
    id,
    label,
    dir,
    value,
    error,
    library,
    onAddPicture,
    onChange,
}: {
    id: string;
    label: string;
    dir: 'ltr' | 'rtl';
    value: string;
    error?: string;
    library: string[];
    onAddPicture: (path: string) => void;
    onChange: (value: string) => void;
}) {
    const area = useRef<HTMLTextAreaElement>(null);
    const [mode, setMode] = useState<string | null>('write');
    const [html, setHtml] = useState('');
    const [problem, setProblem] = useState<string>();

    /** Swaps the selected text, in a way the browser can undo. */
    const replace = (change: (selected: string) => string, lines = false) => {
        const el = area.current;

        if (!el) {
            return;
        }

        let { selectionStart: from, selectionEnd: to } = el;

        if (lines) {
            from = value.lastIndexOf('\n', from - 1) + 1;
            const end = value.indexOf('\n', to);
            to = end === -1 ? value.length : end;
        }

        const next = change(value.slice(from, to));
        el.focus();
        el.setSelectionRange(from, to);

        if (!document.execCommand('insertText', false, next)) {
            onChange(value.slice(0, from) + next + value.slice(to));
        }
    };

    const wrap = (mark: string, sample: string) => () =>
        replace((text) => `${mark}${text || sample}${mark}`);
    const prefix = (mark: (index: number) => string) => () =>
        replace(
            (text) =>
                text
                    .split('\n')
                    .map((line, index) => mark(index) + line)
                    .join('\n'),
            true,
        );
    /** Something that stands on lines of its own. */
    const block = (text: string) => replace(() => `\n\n${text}\n\n`);

    const tools = [
        { name: 'Section heading', Icon: Heading2, run: prefix(() => '## ') },
        { name: 'Smaller heading', Icon: Heading3, run: prefix(() => '### ') },
        { name: 'Bold', Icon: Bold, run: wrap('**', 'bold text') },
        { name: 'Italic', Icon: Italic, run: wrap('*', 'italic text') },
        {
            name: 'Link',
            Icon: Link,
            run: () => replace((text) => `[${text || 'link text'}](https://)`),
        },
        { name: 'Bullet list', Icon: List, run: prefix(() => '- ') },
        {
            name: 'Numbered list',
            Icon: ListOrdered,
            run: prefix((index) => `${index + 1}. `),
        },
        { name: 'Quotation', Icon: Quote, run: prefix(() => '> ') },
        {
            name: 'Table',
            Icon: Table,
            run: () =>
                block(
                    '| Heading | Heading |\n| --- | --- |\n| Cell | Cell |\n| Cell | Cell |',
                ),
        },
    ];

    const show = async (next: string | null) => {
        setMode(next);

        if (next !== 'preview') {
            return;
        }

        setProblem(undefined);

        try {
            const answer = await post<{ html: string }>(
                '/dashboard/posts/preview',
                { body: value },
            );
            setHtml(answer.html);
        } catch (reason) {
            setProblem((reason as Error).message);
        }
    };

    return (
        <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={id} className="text-sm font-medium">
                    {label}
                </label>
                <Tabs
                    label="Editor"
                    value={mode}
                    onChange={(next) => void show(next)}
                    items={[
                        { value: 'write', label: 'Write' },
                        { value: 'preview', label: 'Preview' },
                    ]}
                />
            </div>

            {mode === 'preview' ? (
                <div
                    className="klc-site min-h-64 rounded-md border p-5 sm:p-8"
                    dir={dir}
                >
                    {problem ? (
                        <p>{problem}</p>
                    ) : (
                        // Made and cleaned on the server, as for the site.
                        <div
                            className="s-art"
                            dir={dir}
                            dangerouslySetInnerHTML={{ __html: html }}
                        />
                    )}
                </div>
            ) : (
                <div>
                    <div className="flex flex-wrap gap-0.5 rounded-t-md border border-b-0 bg-muted/50 p-1">
                        {tools.map(({ name, Icon, run }) => (
                            <Button
                                key={name}
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                aria-label={name}
                                title={name}
                                onClick={run}
                            >
                                <Icon aria-hidden="true" />
                            </Button>
                        ))}
                        <PicturePicker
                            library={library}
                            onAdd={onAddPicture}
                            onPick={(path) =>
                                // Once the dialog has given the focus back.
                                window.setTimeout(
                                    () =>
                                        block(
                                            `![What the picture shows](${path}-1920.webp "Caption")`,
                                        ),
                                    50,
                                )
                            }
                        >
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                aria-label="Picture"
                                title="Picture"
                            >
                                <Image aria-hidden="true" />
                            </Button>
                        </PicturePicker>
                    </div>
                    <Textarea
                        ref={area}
                        id={id}
                        dir={dir}
                        rows={20}
                        className="rounded-t-none leading-relaxed"
                        aria-invalid={error ? true : undefined}
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                    />
                </div>
            )}
            <InputError message={error} />
        </div>
    );
}
