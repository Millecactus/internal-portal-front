'use client'
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import Presence from "@/components/presence" // Corrected import to default import
export default function Page() {
  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset>
        <AppHeader currentPage="Presence" />
        <div className="flex flex-1 flex-col gap-4 p-4 bg-background">
          <div className="p-4 bg-card rounded-lg shadow flex flex-col gap-4">
            <Presence></Presence>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
