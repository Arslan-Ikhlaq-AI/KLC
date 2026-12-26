import { ImagePlus, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { post, shrink } from '@/lib/admin';

/** Upload a new picture, or choose one already on the site. */
export function PicturePicker({
    library,
    onAdd,
    onPick,
    children,
}: {
    library: string[];
    /** A new picture was uploaded: it joins the library. */
    onAdd: (path: string) => void;
    onPick: (path: string) => void;
    children?: ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string>();
    const input = useRef<HTMLInputElement>(null);

    const upload = async (file: File | undefined) => {
        if (!file) {
            return;
        }

        setBusy(true);
        setError(undefined);

        try {
            const form = new FormData();
            form.append('picture', await shrink(file));
            const { path } = await post<{ path: string }>(
                '/dashboard/posts/pictures',
                form,
            );
            onAdd(path);
            onPick(path);
            setOpen(false);
        } catch (problem) {
            setError((problem as Error).message);
        }

        setBusy(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children ?? (
                    <Button type="button" variant="outline" size="sm">
                        <ImagePlus aria-hidden="true" />
                        Choose a picture
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                <DialogTitle>Choose a picture</DialogTitle>
                <DialogDescription>
                    Upload a JPG, PNG or WebP at least 600 pixels wide (1,920 or
                    more looks best), or use one that is already here.
                </DialogDescription>
                <div>
                    <input
                        ref={input}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(event) => {
                            void upload(event.target.files?.[0]);
                            event.target.value = '';
                        }}
                    />
                    <Button
                        type="button"
                        disabled={busy}
                        onClick={() => input.current?.click()}
                    >
                        <Upload aria-hidden="true" />
                        {busy ? 'Uploading…' : 'Upload a picture'}
                    </Button>
                    <InputError className="mt-2" message={error} />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {library.map((path) => (
                        <button
                            key={path}
                            type="button"
                            className="cursor-pointer overflow-hidden rounded-md outline-offset-2 hover:opacity-80 focus-visible:outline-2"
                            onClick={() => {
                                onPick(path);
                                setOpen(false);
                            }}
                        >
                            <img
                                src={`${path}-960.webp`}
                                alt={path.split('/').pop()?.replace(/-/g, ' ')}
                                loading="lazy"
                                className="aspect-video w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
