import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            locale: 'en' | 'ar';
            company: {
                name: string;
                phone: string;
                whatsapp: string;
                email: string;
                address: string;
                /** Profile links by network; one that is not set is absent. */
                social: Partial<
                    Record<
                        'linkedin' | 'instagram' | 'facebook' | 'youtube',
                        string
                    >
                >;
            };
            quoteReference: string | null;
            cookies: {
                banner: boolean;
                /** The kinds of cookie, besides the necessary, in use. */
                categories: ('preferences' | 'statistics' | 'marketing')[];
                analyticsId: string | null;
            };
            [key: string]: unknown;
        };
    }
}
