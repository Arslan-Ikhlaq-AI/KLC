<?php

namespace Database\Seeders;

use App\Models\Post;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * The first posts on the news and blog page.
 *
 * SAMPLE CONTENT. These three posts were written to fill the page and show
 * how a post looks: they are general good practice for crane hire, not
 * KLC's own statements, and their pictures are stills from the stock
 * footage in the hero film. Read them through, then edit or replace them
 * before the site goes live.
 *
 * Each article's text is a Markdown file in database/seeders/posts, one
 * for English and one for Arabic. The seeder can be run again: a post that
 * is already there is left as it is, with any changes made in the admin.
 *
 *     php artisan db:seed --class=PostSeeder
 */
class PostSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->posts() as $post) {
            Post::query()->firstOrCreate(['slug' => $post['slug']], [
                ...$post,
                'body' => $this->article($post['slug'], 'en'),
                'body_ar' => $this->article($post['slug'], 'ar'),
                'status' => 'published',
            ]);
        }
    }

    private function article(string $slug, string $locale): string
    {
        return trim((string) file_get_contents(__DIR__."/posts/{$slug}.{$locale}.md"));
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function posts(): array
    {
        return [
            [
                'slug' => 'four-numbers-that-pick-the-right-crane',
                // The crane stands to the right of this picture.
                'cover_focus' => '80% 50%',
                'type' => 'blog',
                'topic' => 'lift-planning',
                'title' => 'Four numbers that pick the right crane',
                'title_ar' => 'أربعة أرقام تحدّد الرافعة المناسبة',
                'excerpt' => 'A crane is chosen by what it must lift, how far out, how high and from what ground. Give us those four and the right machine follows.',
                'excerpt_ar' => 'تُختار الرافعة بحسب ما سترفعه، وعلى أي مسافة، وإلى أي ارتفاع، ومن أي أرض. أعطِنا هذه الأربعة ونحدّد لك الآلة المناسبة.',
                'points' => [
                    'The load on the hook is the item plus its rigging: slings, shackles, spreader beam and hook block.',
                    'Radius decides more than weight. The same crane lifts far less at 30 metres than at 8.',
                    'Hook height sets the boom length, and a longer boom lowers capacity at every radius.',
                    'Ground and access can change the choice as much as the load does.',
                ],
                'points_ar' => [
                    'الحمولة على الخطّاف هي وزن القطعة مع عدّة الرفع: الحبال والشواكل وعارضة التوزيع وبكرة الخطّاف.',
                    'نصف القطر أهم من الوزن. الرافعة نفسها ترفع عند 30 مترًا أقل بكثير مما ترفعه عند 8 أمتار.',
                    'ارتفاع الخطّاف يحدّد طول الذراع، والذراع الأطول يقلّل القدرة عند كل نصف قطر.',
                    'الأرض وطريق الدخول قد يغيّران الاختيار بقدر ما تغيّره الحمولة.',
                ],
                'cover' => '/media/posts/crane-at-the-towers',
                'cover_alt' => 'A yellow mobile crane with its boom raised in front of a group of towers',
                'cover_alt_ar' => 'رافعة متحركة صفراء وذراعها مرفوع أمام مجموعة من الأبراج',
                'author' => 'KLC lift planning',
                'author_ar' => 'تخطيط الرفع في KLC',
                'is_featured' => true,
                'published_at' => Carbon::parse('2026-12-22 06:00:00', 'UTC'),
            ],
            [
                'slug' => 'the-new-klc-site-is-live',
                'type' => 'news',
                'topic' => 'company',
                'title' => 'Our new website is live: estimate a lift, plan a hire, brief the desk',
                'title_ar' => 'موقعنا الجديد متاح الآن: قدّر الرفع وخطّط الإيجار وأرسل طلبك',
                'excerpt' => 'The new KLC site puts the fleet, the hire terms and the rentals desk a click away, in English and in Arabic.',
                'excerpt_ar' => 'موقع KLC الجديد يضع الأسطول وشروط الإيجار وقسم التأجير على بُعد نقرة، بالعربية والإنجليزية.',
                'points' => [
                    'Thirteen equipment categories, each with its range and what it is hired for.',
                    'A lift estimator that suggests a crane class from the load and the reach.',
                    'A leasing page that shows how the day rate changes with the length of hire.',
                    'One short form reaches the rentals desk and returns a reference number.',
                ],
                'points_ar' => [
                    'ثلاث عشرة فئة من المعدات، لكل منها نطاقها وما تُستأجر له.',
                    'حاسبة رفع تقترح فئة الرافعة من الحمولة والمدى.',
                    'صفحة تأجير تبيّن كيف يتغيّر السعر اليومي مع مدة الإيجار.',
                    'نموذج قصير واحد يصل إلى قسم التأجير ويعطيك رقمًا مرجعيًا.',
                ],
                'cover' => '/media/posts/lift-over-the-city',
                'cover_alt' => 'A mobile crane lifting beside a tower, with the city behind it',
                'cover_alt_ar' => 'رافعة متحركة ترفع حمولة بجانب برج والمدينة خلفها',
                'author' => 'KLC',
                'author_ar' => 'KLC',
                'is_featured' => false,
                'published_at' => Carbon::parse('2026-12-24 06:00:00', 'UTC'),
            ],
            [
                'slug' => 'moving-a-mobile-crane-by-road',
                'type' => 'blog',
                'topic' => 'transport',
                'title' => 'From our yard to your gate: moving a mobile crane by road',
                'title_ar' => 'من ساحتنا إلى بوابتك: نقل الرافعة المتحركة على الطريق',
                'excerpt' => 'A large crane does not simply drive to site. Here is what is planned between the order and the moment the outriggers go down, and what a site can do to make the day go smoothly.',
                'excerpt_ar' => 'الرافعة الكبيرة لا تسير إلى الموقع ببساطة. هذا ما يُخطَّط له بين الطلب ولحظة إنزال الدعامات، وما يستطيع الموقع فعله ليمرّ اليوم بسلاسة.',
                'points' => [
                    'A large crane travels as a heavy load, with a permit and sometimes an escort.',
                    'Big cranes arrive in parts: the carrier first, the counterweight on trailers behind it.',
                    'Road moves are timed around traffic restrictions, so the travel window sets the day.',
                    'A gate, a turn in and firm ground are the three things to check on site.',
                ],
                'points_ar' => [
                    'الرافعة الكبيرة تسير كحمولة ثقيلة، بتصريح ومع مرافقة أحيانًا.',
                    'الرافعات الكبيرة تصل على أجزاء: الهيكل أولًا ثم الأثقال على مقطورات خلفه.',
                    'تُوقَّت رحلات الطريق بحسب قيود السير، فوقت السير المسموح هو ما يحدّد اليوم.',
                    'البوابة والانعطاف للدخول والأرض الصلبة: ثلاثة أمور تُراجَع في الموقع.',
                ],
                'cover' => '/media/posts/crane-on-the-road',
                'cover_alt' => 'A yellow KLC all-terrain crane driving along a road, seen from above',
                'cover_alt_ar' => 'رافعة KLC صفراء تسير على الطريق كما تُرى من الأعلى',
                'author' => 'KLC dispatch desk',
                'author_ar' => 'قسم الإرسال في KLC',
                'is_featured' => false,
                'published_at' => Carbon::parse('2026-12-15 06:00:00', 'UTC'),
            ],
        ];
    }
}
