'use client'
import * as React from "react"
import { usePathname } from "next/navigation"
import { BookOpen, Users, Calendar, Command, UserCog, CalendarDays, UsersRound } from "lucide-react"
import { PERMISSIONS, hasPermission } from "@/lib/roles-utils"
import Image from "next/image"
import Link from "next/link"
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarFooter
} from "@/components/ui/sidebar"

import { NavUser } from "@/components/nav-user"
import { getUser } from "@/lib/utils"
const user = getUser() || {
    firstname: "You",
    lastname: "",
    email: "contact@programisto.fr",
    avatar: "/avatar.png",
}
const data = {
    user: user,
    navMain: [
        {
            title: "Admin dashboard",
            url: "/admin",
            icon: Command,
            isActive: false,
            permissions: undefined,
        },
        {
            title: "Gestion des quêtes",
            url: "/admin/quests",
            icon: BookOpen,
            isActive: false,
            permissions: [PERMISSIONS.ADMIN_QUESTMANAGEMENT],
        },
        {
            title: "Gestion des badges",
            url: "/admin/badges",
            icon: BookOpen,
            isActive: false,
            permissions: [PERMISSIONS.ADMIN_QUESTMANAGEMENT],
        },
        {
            title: "Gestion des groupes",
            url: "/admin/groups",
            icon: UsersRound,
            isActive: false,
            permissions: undefined,
        },
        {
            title: "Gestion des rôles",
            url: "/admin/roles",
            icon: UserCog,
            isActive: false,
            permissions: undefined,
        },
        {
            title: "Gestion des événements",
            url: "/admin/events",
            icon: CalendarDays,
            isActive: false,
            permissions: undefined,
        },
        {
            title: "Gestion des cooptations",
            url: "/admin/cooptations",
            icon: Users,
            isActive: false,
            permissions: undefined,
        },
        {
            title: "Gestion des absences",
            url: "/admin/leaves",
            icon: Calendar,
            isActive: false,
            permissions: undefined,
        }
    ],
    userAccess: {
        title: "Dashboard",
        url: "/dashboard",
        icon: Command,
        isActive: false,
        permissions: undefined,
    },
}

export function AdminSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname()
    const [activeItem, setActiveItem] = React.useState(() => {
        return data.navMain.find(item => {
            if (item.url === "/admin" && pathname === "/admin") {
                return true;
            }
            return pathname.startsWith(item.url) && item.url !== "/admin";
        }) || data.navMain[0]
    })

    React.useEffect(() => {
        const currentItem = data.navMain.find(item => {
            if (item.url === "/admin" && pathname === "/admin") {
                return true;
            }
            return pathname.startsWith(item.url) && item.url !== "/admin";
        })
        if (currentItem) {
            setActiveItem(currentItem)
        }
    }, [pathname])

    return (
        <Sidebar
            collapsible="icon"
            {...props}
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="md:h-8 md:p-0">
                            <Link href="/admin">
                                <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-sidebar-primary-foreground">
                                    <Image src="/51.png" width="100" height="100" alt="Logo" className="h-8 w-8" />
                                </div>
                                <span className="hidden md:block text-lg font-bold">Administration</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent className="px-1.5 md:px-0">
                        <SidebarMenu>
                            {data.navMain.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    {(!item.permissions || hasPermission(data.user, item.permissions[0])) && (
                                        <a href={item.url}>
                                            <SidebarMenuButton
                                                tooltip={{
                                                    children: item.title,
                                                    hidden: false,
                                                }}
                                                onClick={() => {
                                                    setActiveItem(item)
                                                }}
                                                isActive={activeItem.title === item.title}
                                                className="px-2.5 md:px-2 data-[active=true]:bg-[rgb(251,191,36)] data-[active=true]:text-white"
                                            >
                                                <item.icon className="data-[active=true]:text-white" />
                                                <span className="data-[active=true]:text-white">{item.title}</span>
                                            </SidebarMenuButton>
                                        </a>
                                    )}
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarGroup>
                    <SidebarGroupContent className="px-1.5 md:px-0">
                        <SidebarMenu>
                            {(!data.userAccess.permissions || hasPermission(data.user, data.userAccess.permissions[0])) && (
                                <SidebarMenuItem>
                                    <a href={data.userAccess.url} target="_blank" rel="noopener noreferrer">
                                        <SidebarMenuButton
                                            tooltip={{
                                                children: data.userAccess.title,
                                                hidden: false,
                                            }}
                                            className="px-2.5 md:px-2"
                                        >
                                            <data.userAccess.icon />
                                            <span>{data.userAccess.title}</span>
                                        </SidebarMenuButton>
                                    </a>
                                </SidebarMenuItem>
                            )}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
                <NavUser user={data.user} />
            </SidebarFooter>
        </Sidebar>
    )
} 