'use client'
import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Command, Bolt, CircleParking, Star, Users, Calendar } from "lucide-react"
import { PERMISSIONS, ROLES, hasPermission, hasRole } from "@/lib/roles-utils"
import { NavUser } from "@/components/nav-user"
import { useTheme } from "@/components/theme-provider"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from "@/components/ui/sidebar"

import { getUser } from "@/lib/utils"

const defaultUser = {
  firstname: "You",
  lastname: "",
  email: "contact@programisto.fr",
  avatar: "/avatar.png",
}
const data = {
  user: defaultUser,
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Bolt,
      isActive: true,
      permissions: undefined,
    },
    {
      title: "Presence",
      url: "/presence",
      icon: CircleParking,
      isActive: false,
      permissions: undefined,
    },
    /*{
      title: "Absences",
      url: "/leaves",
      icon: Calendar,
      isActive: false,
      permissions: undefined,
    },*/
    {
      title: "Cooptation",
      url: "/cooptation",
      icon: Users,
      isActive: false,
      permissions: undefined,
    },
    {
      title: "Levelling",
      url: "/levelling",
      icon: Star,
      isActive: false,
      permissions: undefined,
    }
  ],
  admin: {
    title: "Admin",
    url: "/admin",
    icon: Command,
    isActive: false,
    requiredPermission: PERMISSIONS.ADMIN_ACCESS,
  },
  mails: [
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const { theme } = useTheme()
  const [resolvedTheme, setResolvedTheme] = React.useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = React.useState(false)
  const [user, setUser] = React.useState(() => getUser() || defaultUser)
  const [activeItem, setActiveItem] = React.useState(() => {
    return data.navMain.find(item => pathname.startsWith(item.url)) || data.navMain[0]
  })
  const [canAccessAdmin, setCanAccessAdmin] = React.useState(false)
  const [isCheckingAdmin, setIsCheckingAdmin] = React.useState(true)

  React.useEffect(() => {
    const currentItem = data.navMain.find(item => pathname.startsWith(item.url))
    if (currentItem) {
      setActiveItem(currentItem)
    }
  }, [pathname])

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    if (!mounted) return

    // Détecter le thème réel qui s'affiche
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      setResolvedTheme(mediaQuery.matches ? 'dark' : 'light')

      const handleChange = (e: MediaQueryListEvent) => {
        setResolvedTheme(e.matches ? 'dark' : 'light')
      }

      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    } else {
      setResolvedTheme(theme as 'light' | 'dark')
    }
  }, [theme, mounted])

  React.useEffect(() => {
    const checkAdminAccess = async () => {
      setIsCheckingAdmin(true)
      try {
        const currentUser = getUser()
        if (currentUser) {
          const hasAdminPermission = await hasPermission(currentUser, data.admin.requiredPermission)
          setCanAccessAdmin(hasAdminPermission)
        } else {
          setCanAccessAdmin(false)
        }
      } catch (error) {
        console.error('Error checking admin access:', error)
        setCanAccessAdmin(false)
      } finally {
        setIsCheckingAdmin(false)
      }
    }

    checkAdminAccess()
  }, [])

  // Écouter les mises à jour du profil utilisateur
  React.useEffect(() => {
    const handleUserProfileUpdate = async (event: CustomEvent) => {
      const updatedUser = event.detail
      console.log('AppSidebar reçoit l\'événement userProfileUpdated:', updatedUser)
      setUser(updatedUser)

      // Recalculer les permissions admin avec les nouvelles données
      if (updatedUser) {
        try {
          console.log('AppSidebar - Données utilisateur reçues pour recalcul admin:', updatedUser)
          console.log('AppSidebar - Roles présents:', updatedUser.roles)
          console.log('AppSidebar - Permissions présentes:', updatedUser.permissions)

          const adminRole = await hasRole(updatedUser, ROLES.ADMIN)
          const adminPermission = await hasPermission(updatedUser, PERMISSIONS.ADMIN_ACCESS)
          setCanAccessAdmin(adminRole && adminPermission)
          console.log('AppSidebar - Permissions admin recalculées:', adminRole && adminPermission)
        } catch (error) {
          console.error('Erreur lors du recalcul des permissions admin:', error)
        }
      }
    }

    window.addEventListener('userProfileUpdated', handleUserProfileUpdate as unknown as EventListener)

    return () => {
      window.removeEventListener('userProfileUpdated', handleUserProfileUpdate as unknown as EventListener)
    }
  }, [])

  return (
    <Sidebar
      collapsible="icon"
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="md:h-8 md:p-0">
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-sidebar-primary-foreground">
                  <Command className="size-4" />
                  <Image
                    src={mounted && resolvedTheme === 'dark' ? "/52.png" : "/50.png"}
                    width="100"
                    height="100"
                    alt="Logo"
                    className="h-8 w-8"
                  />
                </div>
                <span className="hidden md:block text-lg font-bold">My Programisto</span>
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
                  {(!item.permissions) && (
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
              {canAccessAdmin && !isCheckingAdmin && (
                <SidebarMenuItem>
                  <a href={data.admin.url}>
                    <SidebarMenuButton
                      tooltip={{
                        children: data.admin.title,
                        hidden: false,
                      }}
                      className="px-2.5 md:px-2"
                    >
                      <data.admin.icon />
                      <span>{data.admin.title}</span>
                    </SidebarMenuButton>
                  </a>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
