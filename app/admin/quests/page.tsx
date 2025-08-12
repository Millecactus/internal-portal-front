'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy } from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { PERMISSIONS } from "@/lib/roles-utils"

export default function QuestsPage() {
    return (
        <AuthGuard
            requireAuth={true}
            requiredPermissions={[PERMISSIONS.ADMIN_QUESTMANAGEMENT]}
        >
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold">Gestion des quêtes</h1>
                    <p className="text-muted-foreground">
                        Accès requis : Permission Admin_QuestManagement
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Trophy className="h-5 w-5" />
                            Liste des quêtes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>Cette page nécessite uniquement la permission Admin_QuestManagement.</p>
                        <p>Vous avez accès car vous possédez cette permission.</p>
                    </CardContent>
                </Card>
            </div>
        </AuthGuard>
    )
} 