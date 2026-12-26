<?php

namespace App\Support;

use League\CommonMark\Environment\Environment;
use League\CommonMark\Extension\Autolink\AutolinkExtension;
use League\CommonMark\Extension\CommonMark\CommonMarkCoreExtension;
use League\CommonMark\Extension\ExternalLink\ExternalLinkExtension;
use League\CommonMark\Extension\HeadingPermalink\HeadingPermalinkExtension;
use League\CommonMark\Extension\Strikethrough\StrikethroughExtension;
use League\CommonMark\Extension\Table\TableExtension;
use League\CommonMark\MarkdownConverter;

/**
 * Turns the Markdown an article is written in into the HTML its page
 * shows, and lists its sections for the "In this article" panel.
 *
 * What an author can use: ## for a section and ### for a part of one,
 * paragraphs, **bold**, *italic*, links, bullet and numbered lists,
 * > for a quotation, tables, and pictures: ![what it shows](/path "caption").
 * A picture on a line of its own becomes a figure with its caption under
 * it. Any HTML typed into the text is removed, so what is stored can be
 * shown as it is.
 */
class ArticleBody
{
    private static ?MarkdownConverter $converter = null;

    /**
     * @return array{html: string, sections: list<array{id: string, title: string}>}
     */
    public static function render(?string $markdown): array
    {
        $html = self::converter()->convert((string) $markdown)->getContent();
        $html = self::figures($html);
        // A link on a line of its own is shown as a way on, with an arrow.
        $html = (string) preg_replace('~<p>(<a\s[^>]*>[^<]*</a>)</p>~u', '<p class="s-art-go">$1</p>', $html);
        // Tables scroll sideways in a box of their own. They, quotations and
        // figures come in as they are scrolled to (data-reveal).
        $html = str_replace(
            ['<table>', '</table>', '<blockquote>'],
            ['<div class="s-art-table" data-reveal><table>', '</table></div>', '<blockquote data-reveal>'],
            $html,
        );

        return ['html' => $html, 'sections' => self::sections($html)];
    }

    private static function converter(): MarkdownConverter
    {
        if (self::$converter) {
            return self::$converter;
        }

        $environment = new Environment([
            'html_input' => 'strip',
            'allow_unsafe_links' => false,
            'max_nesting_level' => 12,
            // Each heading gets an id made from its words, so the page can
            // link to a section.
            'heading_permalink' => [
                'insert' => 'none',
                'apply_id_to_heading' => true,
                'id_prefix' => '',
                'fragment_prefix' => '',
            ],
            'external_link' => [
                'internal_hosts' => [parse_url((string) config('app.url'), PHP_URL_HOST) ?: 'localhost'],
                'open_in_new_window' => true,
                'noopener' => 'external',
                'noreferrer' => 'external',
            ],
        ]);

        $environment->addExtension(new CommonMarkCoreExtension);
        $environment->addExtension(new TableExtension);
        $environment->addExtension(new StrikethroughExtension);
        $environment->addExtension(new AutolinkExtension);
        $environment->addExtension(new HeadingPermalinkExtension);
        $environment->addExtension(new ExternalLinkExtension);

        return self::$converter = new MarkdownConverter($environment);
    }

    /**
     * A picture that is a paragraph by itself becomes a figure. Its title
     * is the caption. A picture named ...-1920.webp is given its smaller
     * -960.webp file as well, for narrow screens.
     */
    private static function figures(string $html): string
    {
        return (string) preg_replace_callback(
            '~<p>\s*<img\s+([^>]*?)\s*/?>\s*</p>~u',
            function (array $match): string {
                preg_match_all('~([a-z]+)="([^"]*)"~u', $match[1], $pairs, PREG_SET_ORDER);
                $attributes = array_column($pairs, 2, 1);
                $src = $attributes['src'] ?? '';
                $alt = $attributes['alt'] ?? '';
                $caption = $attributes['title'] ?? '';

                if ($src === '') {
                    return '';
                }

                $sizes = '';

                if (str_ends_with($src, '-1920.webp')) {
                    $small = substr($src, 0, -strlen('-1920.webp')).'-960.webp';
                    $sizes = ' srcset="'.$small.' 960w, '.$src.' 1920w" sizes="(min-width: 1024px) 800px, 100vw"';
                }

                return '<figure data-reveal><img src="'.$src.'"'.$sizes.' alt="'.$alt.'" loading="lazy" decoding="async" />'
                    .($caption !== '' ? '<figcaption>'.$caption.'</figcaption>' : '')
                    .'</figure>';
            },
            $html,
        );
    }

    /**
     * The article's sections: every second-level heading, with its id.
     *
     * @return list<array{id: string, title: string}>
     */
    private static function sections(string $html): array
    {
        preg_match_all('~<h2 id="([^"]+)"[^>]*>(.*?)</h2>~su', $html, $matches, PREG_SET_ORDER);

        return array_map(fn (array $match): array => [
            'id' => html_entity_decode($match[1], ENT_QUOTES | ENT_HTML5),
            'title' => trim(html_entity_decode(strip_tags($match[2]), ENT_QUOTES | ENT_HTML5)),
        ], $matches);
    }
}
