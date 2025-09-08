'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Plus, Edit, Download, Trash2, FileText, Calendar, Euro, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
import { userAPI, contractAPI, workContractUtils } from '@/lib/work-contract-api';
import { User as UserType, WorkContract } from '@/types/work-contract';
import { UserContractsList } from '@/components/user-contracts-list';
import { UserInfoCard } from '@/components/user-info-card';

export default function UserContractsPage() {
    const router = useRouter();
    const params = useParams();
    const userId = params.id as string;

    const [user, setUser] = useState<UserType | null>(null);
    const [contracts, setContracts] = useState<WorkContract[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeContract, setActiveContract] = useState<WorkContract | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [contractToDelete, setContractToDelete] = useState<WorkContract | null>(null);

    // Charger les données de l'utilisateur
    const loadUserData = async () => {
        try {
            setLoading(true);
            const [userData, contractsData] = await Promise.all([
                userAPI.getUserById(userId),
                userAPI.getUserContracts(userId)
            ]);

            setUser(userData);
            setContracts(contractsData);

            // Trouver le contrat actif
            const active = contractsData.find(contract => contract.isActive);
            setActiveContract(active || null);
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) {
            loadUserData();
        }
    }, [userId]);

    // Gérer la suppression d'un contrat
    const handleDeleteContract = (contract: WorkContract) => {
        setContractToDelete(contract);
        setShowDeleteDialog(true);
    };

    // Confirmer la suppression
    const confirmDelete = async () => {
        if (!contractToDelete) return;

        try {
            await contractAPI.deleteContract(contractToDelete._id);
            await loadUserData(); // Recharger les données
            setShowDeleteDialog(false);
            setContractToDelete(null);
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
        }
    };

    // Gérer le téléchargement d'un document
    const handleDownloadDocument = async (documentId: string, fileName: string) => {
        try {
            const blob = await contractAPI.downloadDocument(documentId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-center py-8">
                <p className="text-muted-foreground">Utilisateur non trouvé</p>
                <Button onClick={() => router.push('/admin/work-contracts')} className="mt-4">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Retour
                </Button>
            </div>
        );
    }

    return (
        <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_ACCESS]}>
            <SidebarProvider>
                <AdminSidebar />
                <SidebarInset>
                    <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                        <div className="flex items-center gap-2 px-4">
                            <SidebarTrigger className="-ml-1" />
                            <Separator orientation="vertical" className="mr-2 h-4" />
                            <Breadcrumb>
                                <BreadcrumbList>
                                    <BreadcrumbItem className="hidden md:block">
                                        <BreadcrumbLink href="/admin">
                                            Administration
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator className="hidden md:block" />
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href="/admin/work-contracts">
                                            Contrats de travail
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    <BreadcrumbSeparator className="hidden md:block" />
                                    <BreadcrumbItem>
                                        <BreadcrumbLink href={`/admin/work-contracts/user/${userId}`}>
                                            {user ? `${user.firstname} ${user.lastname}` : 'Utilisateur'}
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                    </header>
                    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="outline"
                                onClick={() => router.push('/admin/work-contracts')}
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Retour
                            </Button>
                            <div>
                                <h1 className="text-3xl font-bold">
                                    {user ? `${user.firstname} ${user.lastname}` : 'Utilisateur'}
                                </h1>
                                <p className="text-muted-foreground">
                                    Historique des contrats de travail
                                </p>
                            </div>
                        </div>

                        {/* Informations de l'utilisateur */}
                        <UserInfoCard
                            user={user}
                            activeContract={activeContract}
                            allContracts={contracts}
                            onNewContract={() => router.push(`/admin/work-contracts/new?userId=${userId}`)}
                            showNewContractButton={false}
                        />


                        {/* Historique des contrats */}
                        <UserContractsList
                            contracts={contracts}
                            onEdit={(contract) => router.push(`/admin/work-contracts/edit/${contract._id}`)}
                            onDelete={handleDeleteContract}
                            showActions={true}
                            viewMode="table"
                            newContractButton={
                                <Button
                                    size="sm"
                                    onClick={() => router.push(`/admin/work-contracts/new?userId=${userId}`)}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Nouveau contrat
                                </Button>
                            }
                        />
                    </div>
                </SidebarInset>
            </SidebarProvider>

            {/* Dialog de confirmation de suppression */}
            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmer la suppression</DialogTitle>
                        <DialogDescription>
                            Êtes-vous sûr de vouloir supprimer ce contrat ? Cette action est irréversible.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowDeleteDialog(false);
                                setContractToDelete(null);
                            }}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                        >
                            Supprimer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AuthGuard>
    );
}
