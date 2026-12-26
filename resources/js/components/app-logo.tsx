import AppLogoIcon from '@/components/app-logo-icon';
import { KlcEmblem } from '@/components/klc-logo';

/** The crane logo over the menu; only its K when the menu is folded. */
export default function AppLogo() {
    return (
        <>
            <KlcEmblem
                className="h-14! w-auto! text-white group-data-[collapsible=icon]:hidden"
            />
            <AppLogoIcon
                className="hidden size-8! text-white group-data-[collapsible=icon]:block"
                label="KLC"
            />
        </>
    );
}
