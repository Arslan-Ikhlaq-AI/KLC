/**
 * The cookie notice and the cookie page, in both languages. What is said
 * here must match what the site really stores: see resources/js/site/
 * consent.ts, and the list on the page (pages/site/cookies.tsx), before
 * adding a cookie anywhere.
 */
const en = {
    link: 'Cookies',
    title: 'Your cookies, your choice',
    // While every optional kind is switched off in the admin.
    plain: 'We use only the cookies this site needs to work.',
    ask: 'Some keep this site working. The rest remember your details, count visits and show which advert brought you here.',
    accept: 'Accept all',
    reject: 'Necessary only',
    settings: 'Cookie settings',
    save: 'Save my choice',
    saved: 'Your choice is saved.',
    ok: 'OK',
    more: 'Read more',
    back: 'Back',
    always: 'Always on',
    kinds: {
        necessary: {
            name: 'Necessary',
            body: 'Keep the site and its forms working and safe.',
        },
        preferences: {
            name: 'Preferences',
            body: 'Remember your language, and fill in your contact details the next time you ask for a quote.',
        },
        statistics: {
            name: 'Statistics',
            body: 'Count visits, so we can see which pages help. We do not store your name or IP address with them.',
        },
        marketing: {
            name: 'Marketing',
            body: 'Show us which advert or campaign a quote request came from.',
        },
    },
    page: {
        title: 'Cookies',
        intro: 'What this site keeps in your browser, why, and for how long. You can change your mind here at any time.',
        yours: 'Your choice',
        list: 'What each one is for',
        name: 'Name',
        purpose: 'What it is for',
        kept: 'Kept for',
        session:
            'Keeps your visit together, so a form you send reaches us and its reference number is shown to you.',
        security:
            'Protects the forms from being sent by another site in your name.',
        choice: 'Remembers what you chose about cookies.',
        appearance:
            'Remembers light or dark display, and how the screens of KLC staff are laid out.',
        language: 'Opens the site in the language you last read it in.',
        details:
            'Your name, company, phone and email, to fill in the quote form. It stays in your browser until you send a form.',
        visitor: 'A random number that tells one visitor from another.',
        ga: 'Set by Google Analytics to tell one visitor from another.',
        source: 'The name of the advert or campaign that brought you here. It is saved with your quote request.',
        minutes: '{n} minutes',
        days: '90 days',
        months: '6 months',
        years: '2 years',
        year: 'Up to 1 year',
        browser:
            'You can also delete cookies at any time in your browser settings.',
    },
};

export type CookieCopy = typeof en;

const ar: CookieCopy = {
    link: 'ملفات الارتباط',
    title: 'ملفات الارتباط باختيارك',
    plain: 'نستخدم فقط ملفات الارتباط التي يحتاجها الموقع ليعمل.',
    ask: 'بعضها يُبقي الموقع يعمل، والباقي يتذكّر بياناتك ويحصي الزيارات ويبيّن أي إعلان أوصلك إلينا.',
    accept: 'قبول الكل',
    reject: 'الضرورية فقط',
    settings: 'إعدادات ملفات الارتباط',
    save: 'حفظ اختياري',
    saved: 'تم حفظ اختيارك.',
    ok: 'حسنًا',
    more: 'اقرأ المزيد',
    back: 'رجوع',
    always: 'مفعّلة دائمًا',
    kinds: {
        necessary: {
            name: 'الضرورية',
            body: 'تُبقي الموقع ونماذجه تعمل بأمان.',
        },
        preferences: {
            name: 'التفضيلات',
            body: 'تتذكّر لغتك، وتملأ بيانات التواصل عندما تطلب عرض سعر في المرة القادمة.',
        },
        statistics: {
            name: 'الإحصاءات',
            body: 'تحصي الزيارات لنعرف أي الصفحات مفيدة. ولا نحفظ معها اسمك ولا عنوان IP.',
        },
        marketing: {
            name: 'التسويق',
            body: 'تبيّن لنا أي إعلان أو حملة جاء منها طلب عرض السعر.',
        },
    },
    page: {
        title: 'ملفات الارتباط',
        intro: 'ما يحفظه هذا الموقع في متصفحك، ولماذا، ولأي مدة. يمكنك تغيير رأيك هنا في أي وقت.',
        yours: 'اختيارك',
        list: 'الغرض من كل ملف',
        name: 'الاسم',
        purpose: 'الغرض منه',
        kept: 'مدة الحفظ',
        session:
            'يحفظ زيارتك متصلة، ليصلنا النموذج الذي ترسله ويظهر لك رقمه المرجعي.',
        security: 'يحمي النماذج من أن يرسلها موقع آخر باسمك.',
        choice: 'يتذكّر ما اخترته بشأن ملفات الارتباط.',
        appearance: 'يتذكّر العرض الفاتح أو الداكن، وترتيب شاشات موظفي KLC.',
        language: 'يفتح الموقع باللغة التي قرأته بها آخر مرة.',
        details:
            'اسمك وشركتك وهاتفك وبريدك، لملء نموذج عرض السعر. تبقى في متصفحك إلى أن ترسل نموذجًا.',
        visitor: 'رقم عشوائي يميّز زائرًا عن آخر.',
        ga: 'يضعه Google Analytics ليميّز زائرًا عن آخر.',
        source: 'اسم الإعلان أو الحملة التي أوصلتك إلينا. ويُحفظ مع طلب عرض السعر.',
        minutes: '{n} دقيقة',
        days: '90 يومًا',
        months: '6 أشهر',
        years: 'سنتان',
        year: 'حتى سنة واحدة',
        browser: 'يمكنك أيضًا حذف ملفات الارتباط في أي وقت من إعدادات متصفحك.',
    },
};

export const cookieCopy = { en, ar };
