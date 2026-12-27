import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUp,
    ArrowUpRight,
    Facebook,
    Instagram,
    Linkedin,
    Mail,
    MapPin,
    Phone,
    Youtube,
} from 'lucide-react';
import { FooterWord } from '@/components/site/footer-word';
import { Logo } from '@/components/site/primitives';
import { Tape } from '@/components/site/tape';
import { cookieCopy } from '@/site/content/cookies';
import { SHOW_SERVICES } from '@/site/content/services';
import { useLocale } from '@/site/i18n';

/** The networks KLC can be followed on, in the order their icons appear. */
const NETWORKS = [
    { id: 'linkedin', name: 'LinkedIn', Icon: Linkedin },
    { id: 'instagram', name: 'Instagram', Icon: Instagram },
    { id: 'facebook', name: 'Facebook', Icon: Facebook },
    { id: 'youtube', name: 'YouTube', Icon: Youtube },
] as const;

/**
 * The foot of every page, on charcoal. A length of barrier tape crosses
 * the seam above it. Below that, set straight on the charcoal: the logo
 * with the social media icons on one side; on the other a slim yellow bar
 * that opens the quote form, with the same pages as the menu and the ways
 * to reach KLC under it. Then the company's full name across the full width in
 * grey, which rises in and lightens as the page ends, and a closing bar with
 * the language switch.
 */
export function Footer() {
    const { t, href, locale } = useLocale();
    const { company } = usePage().props;
    const year = new Date().getFullYear();
    const tel = `tel:${company.phone.replace(/\s+/g, '')}`;

    const explore = [
        { label: t.nav.fleet, href: href('/fleet') },
        { label: t.nav.portfolio, href: href('/portfolio') },
        // Only while the services section is on the home page.
        ...(SHOW_SERVICES
            ? [{ label: t.nav.services, href: href('/#services') }]
            : []),
        { label: t.nav.sectors, href: href('/#sectors') },
        { label: t.nav.leasing, href: href('/leasing') },
        { label: t.nav.blog, href: href('/blog') },
        { label: t.nav.contact, href: href('/contact') },
    ];
    // Only the networks that have a profile link set.
    const networks = NETWORKS.flatMap((network) => {
        const url = company.social[network.id];

        return url ? [{ ...network, url }] : [];
    });

    return (
        <footer className="s-footer s-on-dark">
            <Tape />

            <div className="s-wrap">
                <div className="s-footer-grid">
                    <div className="s-footer-brand">
                        <Logo
                            size="footer"
                            label="KLC, Kohsar Liftline"
                            className="h-31 text-white sm:h-[8.7rem]"
                        />
                        <p>{t.footer.tagline}</p>
                        {networks.length > 0 && (
                            <ul
                                className="s-socials"
                                aria-label={t.footer.follow}
                            >
                                {networks.map(({ id, name, url, Icon }) => (
                                    <li key={id}>
                                        <a
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label={name}
                                            title={name}
                                        >
                                            <Icon aria-hidden="true" />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <Link href={href('/quote')} className="s-footer-ask">
                        <span className="s-footer-ask-text">
                            <small>{t.footer.ask}</small>
                            <strong>{t.nav.quote}</strong>
                        </span>
                        <span className="s-footer-ask-go" aria-hidden="true">
                            <ArrowUpRight className="s-flip" />
                        </span>
                    </Link>

                    <nav
                        className="s-footer-explore"
                        aria-label={t.footer.explore}
                    >
                        <h4>{t.footer.explore}</h4>
                        <ul>
                            {explore.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href}>
                                        {link.label}
                                        <ArrowUpRight
                                            className="s-flip"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="s-footer-reach">
                        <h4>{t.footer.contact}</h4>
                        <ul>
                            <li>
                                <a href={tel}>
                                    <span className="s-footer-ic">
                                        <Phone aria-hidden="true" />
                                    </span>
                                    <bdi className="s-footer-phone s-num">
                                        {company.phone}
                                    </bdi>
                                </a>
                            </li>
                            <li>
                                <a href={`mailto:${company.email}`}>
                                    <span className="s-footer-ic">
                                        <Mail aria-hidden="true" />
                                    </span>
                                    <span>{company.email}</span>
                                </a>
                            </li>
                            <li>
                                <span className="s-footer-ic">
                                    <MapPin aria-hidden="true" />
                                </span>
                                <span className="s-footer-address">
                                    {company.address}
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                <FooterWord />

                <div className="s-footer-bottom">
                    <p>
                        © {year} KLC. {t.footer.rights}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                        <Link href={href('/cookies')}>
                            {cookieCopy[locale].link}
                        </Link>
                        <Link
                            href="/"
                            lang="en"
                            style={{ fontFamily: "'Poppins', sans-serif" }}
                        >
                            {t.footer.english}
                        </Link>
                        <Link
                            href="/ar"
                            lang="ar"
                            style={{ fontFamily: 'var(--font-arabic)' }}
                        >
                            {t.footer.arabic}
                        </Link>
                        <button
                            type="button"
                            className="flex cursor-pointer items-center gap-2 font-semibold text-white"
                            onClick={() =>
                                window.scrollTo({ top: 0, behavior: 'smooth' })
                            }
                        >
                            {t.footer.top}
                            <ArrowUp className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
}
