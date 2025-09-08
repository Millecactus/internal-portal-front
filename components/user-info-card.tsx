'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Plus } from 'lucide-react';
import { User as UserType, WorkContract, workContractUtils } from '@/lib/work-contract-api';

interface UserInfoCardProps {
    user: UserType;
    activeContract?: WorkContract | null;
    allContracts?: WorkContract[];
    onNewContract?: () => void;
    showNewContractButton?: boolean;
}

export function UserInfoCard({
    user,
    activeContract,
    allContracts = [],
    onNewContract,
    showNewContractButton = true
}: UserInfoCardProps) {
    // Calculer la date d'arrivée (premier contrat le plus ancien)
    const arrivalDate = allContracts.length > 0
        ? allContracts.reduce((oldest, contract) =>
            new Date(contract.startDate) < new Date(oldest.startDate) ? contract : oldest
        ).startDate
        : null;

    // Calculer la date de sortie (date de fin du dernier contrat)
    const departureDate = allContracts.length > 0
        ? allContracts.reduce((latest, contract) => {
            if (!contract.endDate) return latest;
            if (!latest) return contract.endDate;
            return new Date(contract.endDate) > new Date(latest) ? contract.endDate : latest;
        }, null as string | null)
        : null;

    // Calculer le statut basé sur les contrats actifs
    const hasActiveContract = allContracts.some(contract => contract.isActive);
    const userStatus = hasActiveContract ? 'Actif' : 'Inactif';

    return (
        <Card>
            <CardContent className="pt-6">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Statut</p>
                    <Badge className={hasActiveContract ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {userStatus}
                    </Badge>
                </div>

                {activeContract && (
                    <div className="mt-6">

                        {/* Première ligne : Dates et type */}
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-6">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Date d'arrivée</p>
                                <p className="text-lg">{arrivalDate ? workContractUtils.formatDate(arrivalDate) : '-'}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Type de contrat</p>
                                <Badge variant="outline" className="mt-1">
                                    {activeContract.contractType}
                                </Badge>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Date de sortie</p>
                                <p className="text-lg">{departureDate ? workContractUtils.formatDate(departureDate) : '-'}</p>
                            </div>
                            <div></div>
                            <div></div>
                        </div>

                        {/* Deuxième ligne : Détails financiers */}
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                            {activeContract.annualSalary && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Salaire brut annuel</p>
                                    <p className="text-lg">{workContractUtils.formatAmount(activeContract.annualSalary)}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Coût annuel</p>
                                <p className="text-lg">{workContractUtils.formatAmount(activeContract.annualCost)}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Coût mensuel</p>
                                <p className="text-lg">{workContractUtils.formatAmount(activeContract.monthlyCost)}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Coût journalier</p>
                                <p className="text-lg">{workContractUtils.formatAmount(activeContract.dailyCost)}</p>
                            </div>
                            {activeContract.annualSalaryToDailyCostCoefficient && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Coefficient</p>
                                    <p className="text-lg">{activeContract.annualSalaryToDailyCostCoefficient.toFixed(4)}</p>
                                </div>
                            )}
                        </div>

                        {activeContract.notes && (
                            <div className="mt-6 pt-6 border-t">
                                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                                <p className="text-sm bg-muted p-2 rounded">{activeContract.notes}</p>
                            </div>
                        )}
                    </div>
                )}

                {showNewContractButton && onNewContract && (
                    <div className="mt-6 pt-6 border-t">
                        <Button onClick={onNewContract} className="w-full">
                            <Plus className="h-4 w-4 mr-2" />
                            Nouveau contrat
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
