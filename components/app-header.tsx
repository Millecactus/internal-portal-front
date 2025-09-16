'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    ChevronsUpDown,
    LogOut,
    Sun,
    Moon,
    User,
    Bell,
    Command
} from 'lucide-react';

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProfileAvatar } from "@/components/ui/profile-avatar"
import { useTheme } from "@/components/theme-provider"
import { PERMISSIONS, hasPermission } from "@/lib/roles-utils"
import { getUser } from "@/lib/utils"
import { fetchAPI } from "@/lib/api-request-utils"

interface ProfileData {
    firstname: string;
    lastname: string;
    email: string;
}

interface Notification {
    id: number;
    title: string;
    message: string;
    time: string;
    read: boolean;
}

interface AppHeaderProps {
    currentPage?: string;
    breadcrumbItems?: Array<{
        label: string;
        href: string;
    }>;
}

export function AppHeader({ currentPage = "Dashboard", breadcrumbItems = [] }: AppHeaderProps) {
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [canAccessAdmin, setCanAccessAdmin] = useState(false);
    const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);

    const { theme, setTheme } = useTheme();
    const router = useRouter();

    // Récupération des données de profil - optimisé avec cache
    useEffect(() => {
        async function fetchProfileData() {
            try {
                setIsLoadingProfile(true);

                // D'abord, essayer d'utiliser les données en cache
                const cachedUser = getUser();
                if (cachedUser && cachedUser.firstname && cachedUser.lastname && cachedUser.email) {
                    setProfileData({
                        firstname: cachedUser.firstname,
                        lastname: cachedUser.lastname,
                        email: cachedUser.email
                    });
                    setIsLoadingProfile(false);

                    // Récupérer les données fraîches en arrière-plan
                    try {
                        const response = await fetchAPI('/users/profile');
                        if (response.ok) {
                            const data = await response.json();
                            setProfileData(data);
                        }
                    } catch (error) {
                        console.error('Erreur lors de la récupération des données de profil en arrière-plan:', error);
                    }
                    return;
                }

                // Si pas de cache, récupérer depuis l'API
                const response = await fetchAPI('/users/profile');
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des données de profil');
                }
                const data = await response.json();
                setProfileData(data);
            } catch (error) {
                console.error('Erreur lors de la récupération des données de profil:', error);
            } finally {
                setIsLoadingProfile(false);
            }
        }

        fetchProfileData();
    }, []);

    // Vérification des droits admin
    useEffect(() => {
        const checkAdminAccess = async () => {
            setIsCheckingAdmin(true);
            try {
                const currentUser = getUser();
                if (currentUser) {
                    const hasAdminPermission = await hasPermission(currentUser, PERMISSIONS.ADMIN_ACCESS);
                    setCanAccessAdmin(hasAdminPermission);
                } else {
                    setCanAccessAdmin(false);
                }
            } catch (error) {
                console.error('Error checking admin access:', error);
                setCanAccessAdmin(false);
            } finally {
                setIsCheckingAdmin(false);
            }
        };

        checkAdminAccess();
    }, []);

    return (
        <header className="sticky top-0 z-50 flex shrink-0 items-center gap-2 border-b bg-background p-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />

            <Breadcrumb className="flex-1">
                <BreadcrumbList>
                    {breadcrumbItems.length > 0 ? (
                        breadcrumbItems.map((item, index) => (
                            <BreadcrumbItem key={index} className="hidden md:block">
                                <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
                            </BreadcrumbItem>
                        ))
                    ) : (
                        <BreadcrumbItem className="hidden md:block">
                            <BreadcrumbLink href="/dashboard">{currentPage}</BreadcrumbLink>
                        </BreadcrumbItem>
                    )}
                </BreadcrumbList>
            </Breadcrumb>

            {/* Bouton Admin */}
            {canAccessAdmin && !isCheckingAdmin && (
                <div className="flex items-center">
                    <Link href="/admin" target="_blank">
                        <button className="flex items-center gap-2 rounded-lg p-2 hover:bg-accent transition-colors">
                            <Command className="h-5 w-5" />
                            <span className="hidden md:block text-sm font-medium">Admin</span>
                        </button>
                    </Link>
                </div>
            )}

            {/* Système de notifications */}
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="relative flex items-center justify-center rounded-lg p-2 hover:bg-accent transition-colors">
                            <Bell className="h-5 w-5" />
                            {notifications.filter(n => !n.read).length > 0 && (
                                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-xs text-white flex items-center justify-center">
                                    {notifications.filter(n => !n.read).length}
                                </span>
                            )}
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-80 rounded-lg"
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-3 font-semibold">
                            Notifications
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.map((notification) => (
                                <div key={notification.id} className="p-3 hover:bg-accent transition-colors">
                                    <div className="flex items-start gap-3">
                                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!notification.read ? 'bg-blue-500' : 'bg-transparent'}`} />
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-medium ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                {notification.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {notification.time}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {notifications.length === 0 && (
                                <div className="p-3 text-center text-muted-foreground">
                                    Aucune notification
                                </div>
                            )}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Profil utilisateur */}
            <div className="flex items-center">
                {isLoadingProfile ? (
                    // Skeleton pendant le chargement
                    <div className="flex items-center gap-2 rounded-lg p-2">
                        <div className="h-8 w-8 rounded-lg bg-muted animate-pulse" />
                    </div>
                ) : profileData ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-2 rounded-lg p-2 hover:bg-accent transition-colors">
                                <ProfileAvatar
                                    user={{
                                        firstname: profileData.firstname,
                                        lastname: profileData.lastname,
                                        email: profileData.email,
                                        avatar: "/avatar.png"
                                    }}
                                    className="h-8 w-8 rounded-lg"
                                />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            className="w-56 rounded-lg"
                            align="end"
                            sideOffset={4}
                        >
                            <DropdownMenuLabel className="p-0 font-normal">
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                    <ProfileAvatar
                                        user={{
                                            firstname: profileData.firstname,
                                            lastname: profileData.lastname,
                                            email: profileData.email,
                                            avatar: "/avatar.png"
                                        }}
                                        className="h-8 w-8 rounded-lg"
                                    />
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{profileData.firstname} {profileData.lastname}</span>
                                        <span className="truncate text-xs">{profileData.email}</span>
                                    </div>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                    {theme === "dark" ? <Moon className="h-4 w-4" /> : theme === "light" ? <Sun className="h-4 w-4" /> : <span className="h-4 w-4">💻</span>}
                                    <span>Thème</span>
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    <DropdownMenuItem onClick={() => setTheme("light")}>
                                        <Sun className="mr-2 h-4 w-4" />
                                        <span>Clair</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setTheme("dark")}>
                                        <Moon className="mr-2 h-4 w-4" />
                                        <span>Sombre</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setTheme("system")}>
                                        <span className="mr-2 h-4 w-4">💻</span>
                                        <span>Système</span>
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => router.push('/profile')}
                                className="cursor-pointer hover:cursor-pointer"
                            >
                                <User className="mr-2 h-4 w-4" />
                                Mon Profil
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => router.push('/logout')}
                                className="cursor-pointer hover:cursor-pointer"
                            >
                                <LogOut />
                                Log out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : null}
            </div>
        </header>
    );
}
