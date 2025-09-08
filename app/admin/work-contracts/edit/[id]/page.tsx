'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserSearchSelect } from '@/components/ui/user-search-select';
import { DatePicker } from '@/components/ui/date-picker';
import { Textarea } from '@/components/ui/textarea';
import { ContractDocuments } from '@/components/contract-documents';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { userAPI, contractAPI, optionsAPI } from '@/lib/work-contract-api';
import { fetchAPI } from '@/lib/api-request-utils';
import { User, CreateContractData, ContractOptions, ContractType, WorkTimeType, WorkContract } from '@/types/work-contract';

function EditContractPageContent() {
    const router = useRouter();
    const params = useParams();
    const contractId = params.id as string;

    const [users, setUsers] = useState<User[]>([]);
    const [options, setOptions] = useState<ContractOptions | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [documents, setDocuments] = useState<string[]>([]);
    const [startDate, setStartDate] = useState<Date | undefined>(undefined);
    const [endDate, setEndDate] = useState<Date | undefined>(undefined);
    const [showConfirmDialog, setShowConfirmDialog] = useState(false);
    const [contract, setContract] = useState<WorkContract | null>(null);

    const [formData, setFormData] = useState<CreateContractData>({
        user: '',
        contractType: ContractType.CDI,
        startDate: '',
        endDate: '',
        annualCost: 0,
        monthlyCost: 0,
        dailyCost: 0,
        annualSalary: 0,
        annualSalaryToDailyCostCoefficient: 0.0078,
        weeklyHours: WorkTimeType.HOURS_35,
        notes: ''
    });

    // Fonctions de calcul automatique des coûts
    const calculateCosts = (contractType: ContractType, field: 'annual' | 'monthly' | 'daily' | 'salary', value: number) => {
        let annualCost = formData.annualCost;
        let monthlyCost = formData.monthlyCost;
        let dailyCost = formData.dailyCost;
        let annualSalary = formData.annualSalary || 0;
        const coefficient = formData.annualSalaryToDailyCostCoefficient || 0.0078;

        switch (contractType) {
            case ContractType.CDI:
            case ContractType.CDD:
            case ContractType.APPRENTICESHIP:
            case ContractType.PROFESSIONAL:
                if (field === 'annual') {
                    annualCost = value;
                    dailyCost = value * coefficient;
                    monthlyCost = dailyCost * 18;
                } else if (field === 'monthly') {
                    monthlyCost = value;
                    dailyCost = value / 18;
                    annualCost = dailyCost / coefficient;
                } else if (field === 'daily') {
                    dailyCost = value;
                    monthlyCost = value * 18;
                    annualCost = value / coefficient;
                } else if (field === 'salary') {
                    annualSalary = value;
                    dailyCost = value * coefficient;
                    monthlyCost = dailyCost * 18;
                    annualCost = dailyCost / coefficient;
                }
                break;

            case ContractType.FREELANCE:
                if (field === 'daily') {
                    dailyCost = value;
                    monthlyCost = value * 18;
                    annualCost = monthlyCost * 12;
                } else if (field === 'monthly') {
                    monthlyCost = value;
                    dailyCost = value / 18;
                    annualCost = value * 12;
                } else if (field === 'annual') {
                    annualCost = value;
                    monthlyCost = value / 12;
                    dailyCost = monthlyCost / 18;
                }
                break;

            case ContractType.INTERNSHIP:
                if (field === 'monthly') {
                    monthlyCost = value;
                    dailyCost = value / 18;
                    annualCost = dailyCost / coefficient;
                } else if (field === 'daily') {
                    dailyCost = value;
                    monthlyCost = value * 18;
                    annualCost = value / coefficient;
                } else if (field === 'annual') {
                    annualCost = value;
                    dailyCost = value * coefficient;
                    monthlyCost = dailyCost * 18;
                }
                break;
        }

        return {
            annualCost: Math.round(annualCost * 100) / 100,
            monthlyCost: Math.round(monthlyCost * 100) / 100,
            dailyCost: Math.round(dailyCost * 100) / 100,
            annualSalary: Math.round(annualSalary * 100) / 100
        };
    };

    // Gérer les changements de coût
    const handleCostChange = (field: 'annual' | 'monthly' | 'daily' | 'salary', value: number) => {
        const newCosts = calculateCosts(formData.contractType, field, value);
        setFormData(prev => ({
            ...prev,
            ...newCosts
        }));
    };

    // Gérer les changements de date
    const handleStartDateChange = (date: Date | undefined) => {
        setStartDate(date);
        setFormData(prev => ({
            ...prev,
            startDate: date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` : ''
        }));
    };

    const handleEndDateChange = (date: Date | undefined) => {
        setEndDate(date);
        setFormData(prev => ({
            ...prev,
            endDate: date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` : ''
        }));
    };

    // Gérer le changement de type de contrat
    const handleContractTypeChange = (contractType: ContractType) => {
        // Recalculer les coûts avec le nouveau type de contrat
        // On garde le coût annuel comme référence
        if (formData.annualCost > 0) {
            const newCosts = calculateCosts(contractType, 'annual', formData.annualCost);
            setFormData(prev => ({
                ...prev,
                contractType,
                ...newCosts
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                contractType
            }));
        }
    };

    // Charger les données initiales
    const loadInitialData = async () => {
        try {
            setLoading(true);
            const [contractData, optionsData, usersData] = await Promise.all([
                contractAPI.getContractById(contractId),
                optionsAPI.getOptions(),
                userAPI.getUsers({ limit: 1000 })
            ]);

            setContract(contractData);
            setOptions(optionsData);
            setUsers(usersData.data);
            setDocuments(contractData.documents || []);

            // Pré-remplir le formulaire avec les données du contrat actuel
            const contractStartDate = contractData.startDate ? new Date(contractData.startDate) : undefined;
            const contractEndDate = contractData.endDate ? new Date(contractData.endDate) : undefined;

            setFormData({
                user: typeof contractData.user === 'string' ? contractData.user : contractData.user._id,
                contractType: contractData.contractType,
                startDate: contractData.startDate || '',
                endDate: contractData.endDate || '',
                annualCost: contractData.annualCost,
                monthlyCost: contractData.monthlyCost,
                dailyCost: contractData.dailyCost,
                annualSalary: contractData.annualSalary || 0,
                annualSalaryToDailyCostCoefficient: contractData.annualSalaryToDailyCostCoefficient || 0.0078,
                weeklyHours: contractData.weeklyHours,
                notes: contractData.notes || ''
            });

            // Initialiser les dates pour les DatePicker
            setStartDate(contractStartDate);
            setEndDate(contractEndDate);
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (contractId) {
            loadInitialData();
        }
    }, [contractId]);

    // Gérer la soumission du formulaire
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.user || !formData.contractType || !formData.startDate || !formData.annualCost) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }

        setShowConfirmDialog(true);
    };

    // Confirmer et sauvegarder
    const confirmSave = async () => {
        try {
            setSaving(true);
            setShowConfirmDialog(false);

            // Mettre à jour le contrat existant avec l'API (inclure les documents)
            const contractDataWithDocuments = {
                ...formData,
                documents: documents
            };

            const response = await fetchAPI(`/work-contract-admin/contracts/${contractId}`, {
                method: 'PUT',
                body: JSON.stringify(contractDataWithDocuments),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Erreur lors de la mise à jour du contrat');
            }

            // Rediriger vers la page de l'utilisateur
            const userId = typeof contract?.user === 'string' ? contract.user : contract?.user._id;
            router.push(`/admin/work-contracts/user/${userId}`);
        } catch (error) {
            console.error('Erreur lors de la modification du contrat:', error);
            alert(error instanceof Error ? error.message : 'Erreur lors de la modification du contrat');
        } finally {
            setSaving(false);
        }
    };


    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (!contract) {
        return (
            <div className="text-center py-8">
                <p className="text-muted-foreground">Contrat non trouvé</p>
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
                                        <BreadcrumbLink href={`/admin/work-contracts/edit/${contractId}`}>
                                            Modifier le contrat
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                </BreadcrumbList>
                            </Breadcrumb>
                        </div>
                    </header>
                    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <Button
                                    variant="outline"
                                    onClick={() => router.push('/admin/work-contracts')}
                                >
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Retour
                                </Button>
                                <div>
                                    <h1 className="text-3xl font-bold">Modifier le contrat</h1>
                                    <p className="text-muted-foreground">
                                        Modifier le contrat de {contract && typeof contract.user !== 'string' ? `${contract.user.firstname} ${contract.user.lastname}` : 'l\'utilisateur'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                {/* Informations de base */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Informations de base</CardTitle>
                                        <CardDescription>
                                            Sélectionnez l'employé et le type de contrat
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <UserSearchSelect
                                                users={users}
                                                value={formData.user}
                                                onValueChange={(value) => setFormData(prev => ({ ...prev, user: value }))}
                                                label="Employé"
                                                placeholder="Sélectionner un employé"
                                                disabled={true}
                                                required
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="contractType">
                                                Type de contrat <span className="text-red-500">*</span>
                                            </Label>
                                            <Select
                                                value={formData.contractType}
                                                onValueChange={(value) => handleContractTypeChange(value as ContractType)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {options?.contractTypes.map((type) => (
                                                        <SelectItem key={type} value={type}>
                                                            {type}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div>
                                            <DatePicker
                                                value={startDate}
                                                onChange={handleStartDateChange}
                                                label="Date de début"
                                                placeholder="Sélectionner une date de début"
                                                required
                                                id="startDate"
                                            />
                                        </div>

                                        <div>
                                            <DatePicker
                                                value={endDate}
                                                onChange={handleEndDateChange}
                                                label="Date de fin"
                                                placeholder="Sélectionner une date de fin"
                                                id="endDate"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Conditions de travail */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Conditions de travail</CardTitle>
                                        <CardDescription>
                                            Définissez le temps de travail et les coûts
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <Label htmlFor="weeklyHours">
                                                Temps de travail <span className="text-red-500">*</span>
                                            </Label>
                                            <Select
                                                value={formData.weeklyHours}
                                                onValueChange={(value) => setFormData(prev => ({ ...prev, weeklyHours: value as WorkTimeType }))}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {options?.workTimeTypes.map((type) => (
                                                        <SelectItem key={type} value={type}>
                                                            {type}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Champ salaire brut annuel pour CDI/CDD */}
                                        {(formData.contractType === ContractType.CDI || formData.contractType === ContractType.CDD) && (
                                            <div>
                                                <Label htmlFor="annualSalary">
                                                    Salaire brut annuel (€) <span className="text-red-500">*</span>
                                                </Label>
                                                <Input
                                                    id="annualSalary"
                                                    type="number"
                                                    step="0.01"
                                                    value={formData.annualSalary || 0}
                                                    onChange={(e) => handleCostChange('salary', parseFloat(e.target.value) || 0)}
                                                    required
                                                />
                                            </div>
                                        )}

                                        <div>
                                            <Label htmlFor="annualCost">
                                                Coût annuel (€) *
                                                {formData.contractType === ContractType.FREELANCE && ' (calculé automatiquement)'}
                                                {(formData.contractType === ContractType.CDI || formData.contractType === ContractType.CDD) && ' (calculé automatiquement)'}
                                            </Label>
                                            <Input
                                                id="annualCost"
                                                type="number"
                                                step="0.01"
                                                value={formData.annualCost}
                                                onChange={(e) => handleCostChange('annual', parseFloat(e.target.value) || 0)}
                                                readOnly={formData.contractType === ContractType.FREELANCE || formData.contractType === ContractType.CDI || formData.contractType === ContractType.CDD}
                                                className={(formData.contractType === ContractType.FREELANCE || formData.contractType === ContractType.CDI || formData.contractType === ContractType.CDD) ? "bg-muted" : ""}
                                                required={formData.contractType !== ContractType.FREELANCE && formData.contractType !== ContractType.CDI && formData.contractType !== ContractType.CDD}
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label htmlFor="monthlyCost">
                                                    Coût mensuel (€)
                                                    {formData.contractType === ContractType.INTERNSHIP && ' *'}
                                                    {formData.contractType === ContractType.FREELANCE && ' (calculé automatiquement)'}
                                                    {(formData.contractType === ContractType.CDI || formData.contractType === ContractType.CDD) && ' (calculé automatiquement)'}
                                                </Label>
                                                <Input
                                                    id="monthlyCost"
                                                    type="number"
                                                    step="0.01"
                                                    value={formData.monthlyCost}
                                                    onChange={(e) => handleCostChange('monthly', parseFloat(e.target.value) || 0)}
                                                    readOnly={formData.contractType !== ContractType.INTERNSHIP && formData.contractType !== ContractType.APPRENTICESHIP && formData.contractType !== ContractType.PROFESSIONAL}
                                                    className={(formData.contractType !== ContractType.INTERNSHIP && formData.contractType !== ContractType.APPRENTICESHIP && formData.contractType !== ContractType.PROFESSIONAL) ? "bg-muted" : ""}
                                                    required={formData.contractType === ContractType.INTERNSHIP}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="dailyCost">
                                                    Coût journalier (€)
                                                    {formData.contractType === ContractType.FREELANCE && ' *'}
                                                    {formData.contractType === ContractType.INTERNSHIP && ' (calculé automatiquement)'}
                                                    {(formData.contractType === ContractType.CDI || formData.contractType === ContractType.CDD) && ' (calculé automatiquement)'}
                                                </Label>
                                                <Input
                                                    id="dailyCost"
                                                    type="number"
                                                    step="0.01"
                                                    value={formData.dailyCost}
                                                    onChange={(e) => handleCostChange('daily', parseFloat(e.target.value) || 0)}
                                                    readOnly={formData.contractType !== ContractType.FREELANCE && formData.contractType !== ContractType.APPRENTICESHIP && formData.contractType !== ContractType.PROFESSIONAL}
                                                    className={(formData.contractType !== ContractType.FREELANCE && formData.contractType !== ContractType.APPRENTICESHIP && formData.contractType !== ContractType.PROFESSIONAL) ? "bg-muted" : ""}
                                                    required={formData.contractType === ContractType.FREELANCE}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Document et notes */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Document et notes</CardTitle>
                                    <CardDescription>
                                        Ajoutez un document de contrat et des notes optionnelles
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <Label htmlFor="documents">Documents de contrat</Label>
                                        <ContractDocuments
                                            documents={documents}
                                            onChange={setDocuments}
                                            maxDocuments={5}
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="notes">Notes</Label>
                                        <Textarea
                                            id="notes"
                                            value={formData.notes}
                                            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                                            placeholder="Notes optionnelles sur le contrat..."
                                            rows={3}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <div className="flex items-center justify-end space-x-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => router.push('/admin/work-contracts')}
                                >
                                    Annuler
                                </Button>
                                <Button type="submit" disabled={saving}>
                                    {saving ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            Modification...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4 mr-2" />
                                            Modifier le contrat
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>

                        {/* Popup de confirmation */}
                        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Confirmation de modification</DialogTitle>
                                    <DialogDescription>
                                        Attention, vous modifiez un contrat et ses conditions sur toute la période concernée.
                                        Cette action est irréversible.
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
                                        Annuler
                                    </Button>
                                    <Button onClick={confirmSave}>
                                        Confirmer la modification
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    );
}

export default function EditContractPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
        }>
            <EditContractPageContent />
        </Suspense>
    );
}
