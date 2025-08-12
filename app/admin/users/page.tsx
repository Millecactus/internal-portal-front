'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { ROLES } from "@/lib/roles-utils"

export default function UsersPage() {
    return (
        <AuthGuard 
            requireAuth={true} 
            requiredRoles={[ROLES.ADMIN]}
        >
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">Gestion des utilisateurs</h1>
                    <p className="text-muted-foreground">
                        Accès requis : Rôle Admin
                    </p>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            Liste des utilisateurs
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Cette page nécessite uniquement le rôle Admin.</p>
                        <p>Vous avez accès car vous possédez le rôle Admin.</p>
                    </CardContent>
                </Card>
            </div>
        </AuthGuard>
    )
}
