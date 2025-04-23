'use client'
import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { Command, Bolt, CircleParking, Star, Users, Calendar } from "lucide-react"

import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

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
      title: "Dashboard",
      url: "/dashboard",
      icon: Bolt,
      isActive: true,
    },
    {
      title: "Presence",
      url: "/presence",
      icon: CircleParking,
      isActive: false,
    },
    {
      title: "Levelling",
      url: "/levelling",
      icon: Star,
      isActive: false,
    },
    {
      title: "Cooptation",
      url: "/cooptation",
      icon: Users,
      isActive: false,
    },
    {
      title: "Absences",
      url: "/leaves",
      icon: Calendar,
      isActive: false,
    }
  ],
  mails: [
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [activeItem, setActiveItem] = React.useState(data.navMain[0])
  const { setOpen } = useSidebar()

  return (

    <Sidebar
      collapsible="icon"
      className="overflow-hidden [&>[data-sidebar=sidebar]]:flex-row"
      style={{ maxWidth: '250px' }} // Limiter la largeur du Sidebar
      {...props}
    >
      <Sidebar
        collapsible="none"
        className=" border-r"
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild className="md:h-8 md:p-0">
                <Link href="/dashboard">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg text-sidebar-primary-foreground">
                    <Command className="size-4" />
                    <Image src="/50.png" width="100" height="100" alt="Logo" className="h-8 w-8" />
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
                    <a href={item.url}>
                      <SidebarMenuButton
                        tooltip={{
                          children: item.title,
                          hidden: false,
                        }}
                        onClick={() => {
                          setActiveItem(item)
                          setOpen(true)
                        }}
                        isActive={activeItem.title === item.title}
                        className="px-2.5 md:px-2"
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </a>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <NavUser user={data.user} />
        </SidebarFooter>
      </Sidebar>
    </Sidebar>

  )
}
