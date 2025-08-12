'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { ROLES } from "@/lib/roles-utils"

export default function ReportsPage() {
    return (
        <AuthGuard
            requireAuth={true}
            requiredRoles={[ROLES.ADMIN, ROLES.USER]}
        >
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">Rapports et statistiques</h1>
                    <p className="text-muted-foreground">
                        Accès requis : Rôle Admin OU Rôle User
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5" />
                            Tableau de bord des rapports
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Cette page nécessite soit le rôle Admin soit le rôle User.</p>
                        <p>Vous avez accès car vous possédez au moins l'un de ces rôles.</p>
                    </CardContent>
                </Card>
            </div>
        </AuthGuard>
    )
}
