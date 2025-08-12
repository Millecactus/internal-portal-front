'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Settings } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { ROLES, PERMISSIONS } from "@/lib/roles-utils"

export default function SettingsPage() {
    return (
        <AuthGuard
            requireAuth={true}
            requiredRoles={[ROLES.ADMIN]}
            requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}
        >
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">Paramètres système</h1>
                    <p className="text-muted-foreground">
                        Accès requis : Rôle Admin ET Permission Admin_Access
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Settings className="h-5 w-5" />
                            Configuration système
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Cette page nécessite à la fois le rôle Admin ET la permission Admin_Access.</p>
                        <p>Vous avez accès car vous possédez les deux.</p>
                    </CardContent>
                </Card>
            </div>
        </AuthGuard>
    )
}
