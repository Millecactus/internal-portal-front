'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Settings, Shield } from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminHeader } from "@/components/admin-header"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { AuthGuard } from "@/components/auth-guard"
import { DebugTokens } from "@/components/debug-tokens"
import { ROLES, PERMISSIONS } from "@/lib/roles-utils"

export default function AdminPage() {
    return (
        <div className="h-screen flex overflow-hidden">
            <AuthGuard
                requireAuth={true}
                requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}
            >
                <SidebarProvider defaultOpen={true}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Admin Dashboard", href: "/admin" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <div className="p-4 bg-card rounded-lg shadow flex flex-col gap-4">
                                <div className="flex justify-between items-center">
                                    <h1 className="text-3xl font-bold">Tableau de bord Admin</h1>
                                    <p className="text-muted-foreground">
                                        Gestion de l&apos;application et des utilisateurs
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">
                                            Gestion des utilisateurs
                                        </CardTitle>
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">24</div>
                                        <p className="text-xs text-muted-foreground">
                                            Utilisateurs actifs
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">
                                            Paramètres système
                                        </CardTitle>
                                        <Settings className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">12</div>
                                        <p className="text-xs text-muted-foreground">
                                            Paramètres configurés
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">
                                            Gestion des permissions
                                        </CardTitle>
                                        <Shield className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">8</div>
                                        <p className="text-xs text-muted-foreground">
                                            Rôles définis
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
                <DebugTokens />
            </AuthGuard>
        </div>
    )
} 