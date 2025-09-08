'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Plus, Eye, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AdminSidebar } from '@/components/admin-sidebar';
import { AuthGuard } from '@/components/auth-guard';
import { PERMISSIONS } from '@/lib/roles-utils';
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { userAPI, workContractUtils } from '@/lib/work-contract-api';
import { User, WorkContract, UserSearchParams } from '@/types/work-contract';

export default function WorkContractsPage() {
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [itemsPerPage] = useState(10);
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
    const [sortBy, setSortBy] = useState('updatedAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // Charger les utilisateurs
    const loadUsers = async (params: UserSearchParams = {}) => {
        try {
            setLoading(true);
            const response = await userAPI.getUsers({
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm || undefined,
                sortBy: 'updatedAt',
                sortOrder: 'desc',
                ...params
            });

            setUsers(response.data);
            setTotalPages(response.pagination.totalPages);
            setTotalItems(response.pagination.totalItems);
        } catch (error) {
            console.error('Erreur lors du chargement des utilisateurs:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, [currentPage, searchTerm, statusFilter, sortBy, sortOrder]);

    // Gérer la recherche
    const handleSearch = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    // Gérer le changement de page
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    // Gérer le changement de filtre de statut
    const handleStatusFilterChange = (value: 'all' | 'active' | 'inactive') => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    // Gérer le changement de tri
    const handleSortChange = (value: string) => {
        const [newSortBy, newSortOrder] = value.split('-');
        setSortBy(newSortBy);
        setSortOrder(newSortOrder as 'asc' | 'desc');
        setCurrentPage(1);
    };

    // Obtenir le contrat actif d'un utilisateur
    const getActiveContract = (user: User): WorkContract | null => {
        if (!user.workContracts || user.workContracts.length === 0) {
            return null;
        }

        // Trouver le contrat actif (le premier qui est actif)
        const activeContract = user.workContracts.find((contract: any) =>
            contract.isActive && contract.contractType
        );

        return activeContract ? (activeContract as unknown as WorkContract) : null;
    };

    // Calculer le statut de l'utilisateur basé sur ses contrats
    const getUserStatus = (user: User): { status: string; color: string } => {
        const hasActiveContract = user.workContracts?.some((contract: any) => contract.isActive) || false;
        return {
            status: hasActiveContract ? 'Actif' : 'Inactif',
            color: hasActiveContract ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        };
    };

    // Formater les informations du contrat
    const formatContractInfo = (contract: WorkContract | null) => {
        if (!contract) {
            return { type: 'Aucun contrat', status: 'bg-gray-100 text-gray-800', details: '' };
        }

        const status = workContractUtils.getContractStatus(contract);
        const statusColor = workContractUtils.getStatusColor(status);

        return {
            type: contract.contractType,
            status: statusColor,
            details: `${workContractUtils.formatAmount(contract.monthlyCost)}/mois • ${contract.weeklyHours}`
        };
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    return (
        <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_WORK_CONTRACTS_ACCESS]}>
            <SidebarProvider>
                <AdminSidebar />
                <SidebarInset>
                    <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="/admin/work-contracts">Contrats de travail</BreadcrumbLink>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </header>
                    <div className="flex flex-1 flex-col gap-4 p-4 bg-background">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Gestion des contrats de travail</CardTitle>
                                <Button onClick={() => router.push('/admin/work-contracts/new')}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Nouveau contrat
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col gap-4 mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Rechercher un employé..."
                                                className="pl-8"
                                                value={searchTerm}
                                                onChange={(e) => handleSearch(e.target.value)}
                                            />
                                        </div>
                                        <Select
                                            value={statusFilter}
                                            onValueChange={handleStatusFilterChange}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder="Statut" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Tous les statuts</SelectItem>
                                                <SelectItem value="active">Actifs</SelectItem>
                                                <SelectItem value="inactive">Inactifs</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Select
                                            value={`${sortBy}-${sortOrder}`}
                                            onValueChange={handleSortChange}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <ArrowUpDown className="mr-2 h-4 w-4" />
                                                <SelectValue placeholder="Trier par" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="updatedAt-desc">Modifié le (récent)</SelectItem>
                                                <SelectItem value="updatedAt-asc">Modifié le (ancien)</SelectItem>
                                                <SelectItem value="lastname-asc">Nom (A-Z)</SelectItem>
                                                <SelectItem value="lastname-desc">Nom (Z-A)</SelectItem>
                                                <SelectItem value="firstname-asc">Prénom (A-Z)</SelectItem>
                                                <SelectItem value="firstname-desc">Prénom (Z-A)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Employé</TableHead>
                                            <TableHead>Type de contrat</TableHead>
                                            <TableHead>Début</TableHead>
                                            <TableHead>Fin</TableHead>
                                            <TableHead>Coût mensuel</TableHead>
                                            <TableHead>Statut</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {users.map((user) => {
                                            const activeContract = getActiveContract(user);
                                            const contractInfo = formatContractInfo(activeContract);
                                            const userStatus = getUserStatus(user);

                                            return (
                                                <TableRow key={user._id}>
                                                    <TableCell>
                                                        <div>
                                                            <div className="font-medium">
                                                                {user.firstname} {user.lastname}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {userStatus.status}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {activeContract ? (
                                                            <Badge variant="outline">
                                                                {activeContract.contractType}
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-muted-foreground">Aucun</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {activeContract ? (
                                                            workContractUtils.formatDate(activeContract.startDate)
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {activeContract?.endDate ? (
                                                            workContractUtils.formatDate(activeContract.endDate)
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {activeContract ? (
                                                            workContractUtils.formatAmount(activeContract.monthlyCost)
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={contractInfo.status}>
                                                            {workContractUtils.getContractStatus(activeContract || {} as WorkContract)}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => router.push(`/admin/work-contracts/user/${user._id}`)}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="mt-4">
                                        <Pagination
                                            pagination={{
                                                currentPage,
                                                totalPages,
                                                totalItems,
                                                itemsPerPage,
                                                hasNextPage: currentPage < totalPages,
                                                hasPreviousPage: currentPage > 1
                                            }}
                                            onPageChange={handlePageChange}
                                            onItemsPerPageChange={() => { }} // Pas de changement d'items par page pour l'instant
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    );
}
