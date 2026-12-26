import type { ComponentProps } from 'react';
import { KlcMark } from '@/components/klc-logo';

/** The square KLC mark: the K with its boom and hook. */
export default function AppLogoIcon(props: ComponentProps<typeof KlcMark>) {
    return <KlcMark {...props} />;
}
