<?php

namespace App\Support;

use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * The pictures of news and blog posts. A post names its picture without
 * size or extension (/storage/posts/name), and two files stand beside each
 * other: name-1920.webp and name-960.webp.
 */
class PostPicture
{
    /** What a post may name as its picture. */
    public const PATTERN = '~^/(?:media|storage)/posts/[a-z0-9]+(?:-[a-z0-9]+)*$~';

    /**
     * Makes both sizes of an uploaded picture and returns its name.
     */
    public static function store(UploadedFile $file): string
    {
        $image = @imagecreatefromstring((string) $file->get());

        if (! $image instanceof GdImage) {
            throw new RuntimeException('The picture could not be read.');
        }

        $words = Str::limit(Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)), 50, '');
        $name = trim($words, '-');
        $name = ($name === '' ? 'picture' : $name).'-'.Str::lower(Str::random(6));

        foreach ([1920, 960] as $width) {
            Storage::disk('public')->put("posts/{$name}-{$width}.webp", self::webp($image, $width));
        }

        return "/storage/posts/{$name}";
    }

    /**
     * Every picture there is to choose from, the newest first.
     *
     * @return list<string>
     */
    public static function library(): array
    {
        $found = [];

        foreach (['/storage/posts' => Storage::disk('public')->path('posts'), '/media/posts' => public_path('media/posts')] as $url => $folder) {
            foreach (glob($folder.'/*-1920.webp') ?: [] as $file) {
                $path = $url.'/'.basename($file, '-1920.webp');

                if (preg_match(self::PATTERN, $path) === 1) {
                    $found[$path] = (int) filemtime($file);
                }
            }
        }

        arsort($found);

        return array_keys($found);
    }

    /** The picture at a width, or at its own if it is narrower. */
    private static function webp(GdImage $image, int $width): string
    {
        $width = max(1, min($width, imagesx($image)));
        $height = max(1, (int) round(imagesy($image) * $width / imagesx($image)));
        $small = imagecreatetruecolor($width, $height);

        // See-through parts become white, as the page behind them is.
        imagefill($small, 0, 0, (int) imagecolorallocate($small, 255, 255, 255));
        imagecopyresampled($small, $image, 0, 0, 0, 0, $width, $height, imagesx($image), imagesy($image));

        ob_start();
        imagewebp($small, null, 82);

        return (string) ob_get_clean();
    }
}
