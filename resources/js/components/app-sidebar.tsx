import { Link, usePage } from '@inertiajs/react';
import {
    ChartColumn,
    ChartLine,
    Construction,
    Contact,
    Cookie,
    ExternalLink,
    Inbox,
    KeyRound,
    LayoutGrid,
    Mail,
    Newspaper,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const footerNavItems: NavItem[] = [
    { title: 'View the website', href: '/', icon: ExternalLink },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const home: NavItem = {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    };
    const work: NavItem[] = auth.isAdmin
        ? [
              home,
              {
                  title: 'Quote requests',
                  href: '/dashboard/quotes',
                  icon: Inbox,
                  count: auth.newQuotes,
              },
              { title: 'Contacts', href: '/dashboard/contacts', icon: Contact },
              {
                  title: 'Visitors',
                  href: '/dashboard/visitors',
                  icon: ChartLine,
              },
              {
                  title: 'News & blog',
                  href: '/dashboard/posts',
                  icon: Newspaper,
              },
          ]
        : [home];
    const rentals: NavItem[] = [
        { title: 'Rentals', href: '/dashboard/rentals', icon: KeyRound },
        { title: 'Machines', href: '/dashboard/cranes', icon: Construction },
        { title: 'Customers', href: '/dashboard/customers', icon: Users },
        {
            title: 'Monthly totals',
            href: '/dashboard/monthly-totals',
            icon: ChartColumn,
        },
    ];
    const setup: NavItem[] = [
        { title: 'Email', href: '/dashboard/email', icon: Mail },
        { title: 'Cookies', href: '/dashboard/cookies', icon: Cookie },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            className="h-18 hover:bg-transparent active:bg-transparent"
                            asChild
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={work} label="Work" />
                {auth.isAdmin && <NavMain items={rentals} label="Rentals" />}
                {auth.isAdmin && <NavMain items={setup} label="Settings" />}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
