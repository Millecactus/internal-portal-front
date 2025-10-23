'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Calendar, Clock, Euro, Users, TrendingUp } from 'lucide-react';
import { User, WorkContract, workContractUtils } from '@/lib/work-contract-api';

interface WorkContractStatsProps {
    users: User[];
    contracts: WorkContract[];
}

export function WorkContractStats({ users, contracts }: WorkContractStatsProps) {
    // Calculer les statistiques
    const totalUsers = users.length;
    const activeContracts = contracts.filter(contract => contract.isActive);
    const usersWithoutContract = users.filter(user =>
        !user.workContracts || user.workContracts.length === 0
    );

    const totalMonthlyCost = activeContracts.reduce((sum, contract) =>
        sum + contract.monthlyCost, 0
    );

    const averageMonthlyCost = activeContracts.length > 0
        ? totalMonthlyCost / activeContracts.length
        : 0;

    // Répartition par type de contrat
    const contractTypes = activeContracts.reduce((acc, contract) => {
        acc[contract.contractType] = (acc[contract.contractType] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    // Répartition par temps de travail
    const workTimeTypes = activeContracts.reduce((acc, contract) => {
        acc[contract.weeklyHours] = (acc[contract.weeklyHours] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Total employés */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total employés</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalUsers}</div>
                    <p className="text-xs text-muted-foreground">
                        {users.filter(user => user.isActive).length} actifs
                    </p>
                </CardContent>
            </Card>

            {/* Contrats actifs */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Contrats actifs</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{activeContracts.length}</div>
                    <p className="text-xs text-muted-foreground">
                        {((activeContracts.length / totalUsers) * 100).toFixed(1)}% des employés
                    </p>
                </CardContent>
            </Card>

            {/* Sans contrat */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Sans contrat</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{usersWithoutContract.length}</div>
                    <p className="text-xs text-muted-foreground">
                        {((usersWithoutContract.length / totalUsers) * 100).toFixed(1)}% des employés
                    </p>
                </CardContent>
            </Card>

            {/* Coût mensuel total */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Coût mensuel total</CardTitle>
                    <Euro className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {workContractUtils.formatAmount(totalMonthlyCost)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {workContractUtils.formatAmount(totalMonthlyCost * 12)} par an
                    </p>
                </CardContent>
            </Card>

            {/* Coût mensuel moyen */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Coût mensuel moyen</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {workContractUtils.formatAmount(averageMonthlyCost)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Par employé avec contrat
                    </p>
                </CardContent>
            </Card>

            {/* Types de contrats */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Types de contrats</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {Object.entries(contractTypes).map(([type, count]) => (
                            <div key={type} className="flex justify-between text-sm">
                                <span className="text-muted-foreground">{type}</span>
                                <span className="font-medium">{count}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
