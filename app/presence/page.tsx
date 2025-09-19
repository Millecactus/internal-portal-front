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
    <div className="h-screen flex overflow-hidden">
      <SidebarProvider defaultOpen={false}>
        <AppSidebar />
        <SidebarInset className="flex flex-col h-screen">
          <AppHeader currentPage="Presence" />
          <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
            <div className="p-4 bg-card rounded-lg shadow flex flex-col gap-4">
              <Presence></Presence>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
