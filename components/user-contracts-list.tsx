'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileText, Calendar, Euro, Clock, Download, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { WorkContract, workContractUtils } from '@/lib/work-contract-api';
import { fetchAPI } from '@/lib/api-request-utils';

interface UserContractsListProps {
    contracts: WorkContract[];
    onEdit?: (contract: WorkContract) => void;
    onDelete?: (contract: WorkContract) => void;
    showActions?: boolean;
    viewMode?: 'table' | 'cards';
    newContractButton?: React.ReactNode;
}

export function UserContractsList({
    contracts,
    onEdit,
    onDelete,
    showActions = true,
    viewMode = 'table',
    newContractButton
}: UserContractsListProps) {
    const [view, setView] = useState<'table' | 'cards'>(viewMode);

    // Trier les contrats par date de début (plus récent en premier)
    const sortedContracts = [...contracts].sort((a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );

    if (view === 'cards') {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Contrats ({contracts.length})</h3>
                    <div className="flex items-center space-x-2">
                        {newContractButton}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setView('table')}
                        >
                            <Eye className="h-4 w-4 mr-2" />
                            Vue tableau
                        </Button>
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {sortedContracts.length === 0 ? (
                        <div className="col-span-full">
                            <Card>
                                <CardContent className="text-center py-8">
                                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">Aucun contrat trouvé</p>
                                </CardContent>
                            </Card>
                        </div>
                    ) : (
                        sortedContracts.map((contract) => (
                            <Card key={contract._id} className="w-full">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center space-x-2">
                                        <FileText className="h-5 w-5 text-muted-foreground" />
                                        <CardTitle className="text-lg">{contract.contractType}</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {/* Période */}
                                    <div className="flex items-center space-x-2 text-sm">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span>
                                            Du {workContractUtils.formatDate(contract.startDate)}
                                            {contract.endDate && (
                                                <span> au {workContractUtils.formatDate(contract.endDate)}</span>
                                            )}
                                        </span>
                                    </div>

                                    {/* Détails financiers */}
                                    <div className="space-y-2 text-sm">
                                        {contract.annualSalary && (
                                            <div className="flex items-center space-x-2">
                                                <Euro className="h-4 w-4 text-muted-foreground" />
                                                <span>Salaire: {workContractUtils.formatAmount(contract.annualSalary)}/an</span>
                                            </div>
                                        )}
                                        <div className="flex items-center space-x-2">
                                            <Euro className="h-4 w-4 text-muted-foreground" />
                                            <span>Coût: {workContractUtils.formatAmount(contract.annualCost)}/an</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Euro className="h-4 w-4 text-muted-foreground" />
                                            <span>Journalier: {workContractUtils.formatAmount(contract.dailyCost)}/jour</span>
                                        </div>
                                    </div>

                                    {/* Temps de travail */}
                                    <div className="flex items-center space-x-2 text-sm">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <span>{contract.weeklyHours}</span>
                                        {contract.hasRTT && (
                                            <Badge variant="secondary" className="text-xs">
                                                RTT
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Documents */}
                                    {contract.documents && contract.documents.length > 0 && (
                                        <div className="flex items-center space-x-2 text-sm">
                                            <span className="text-muted-foreground">
                                                {contract.documents.length} document{contract.documents.length > 1 ? 's' : ''}
                                            </span>
                                            <div className="flex space-x-1">
                                                {contract.documents.map((docId, index) => (
                                                    <Button
                                                        key={docId}
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={async () => {
                                                            try {
                                                                const response = await fetchAPI(`/edrm-storage/files/${docId}/download`);
                                                                if (response.ok) {
                                                                    const data = await response.json();
                                                                    if (data.success && data.data.url) {
                                                                        const a = document.createElement('a');
                                                                        a.href = data.data.url;
                                                                        a.download = data.data.filename || `document-${index + 1}`;
                                                                        a.target = '_blank';
                                                                        document.body.appendChild(a);
                                                                        a.click();
                                                                        document.body.removeChild(a);
                                                                    }
                                                                }
                                                            } catch (error) {
                                                                console.error('Erreur lors du téléchargement:', error);
                                                            }
                                                        }}
                                                        title={`Télécharger le document ${index + 1}`}
                                                    >
                                                        <Download className="h-4 w-4" />
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    {showActions && (
                                        <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                                            {onEdit && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onEdit(contract)}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            )}
                                            {onDelete && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onDelete(contract)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Contrats ({contracts.length})</h3>
                <div className="flex items-center space-x-2">
                    {newContractButton}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setView('cards')}
                    >
                        <EyeOff className="h-4 w-4 mr-2" />
                        Vue cartes
                    </Button>
                </div>
            </div>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Type</TableHead>
                            <TableHead>Période</TableHead>
                            <TableHead>Salaire brut annuel</TableHead>
                            <TableHead>Coût annuel</TableHead>
                            <TableHead>Coût journalier</TableHead>
                            <TableHead>Temps</TableHead>
                            <TableHead>Documents</TableHead>
                            {showActions && <TableHead className="text-right">Actions</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedContracts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={showActions ? 8 : 7} className="text-center py-8">
                                    <div className="flex flex-col items-center space-y-2">
                                        <FileText className="h-8 w-8 text-muted-foreground" />
                                        <p className="text-muted-foreground">Aucun contrat trouvé</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedContracts.map((contract) => (
                                <TableRow key={contract._id}>
                                    <TableCell>
                                        <Badge variant="outline">
                                            {contract.contractType}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">
                                                {workContractUtils.formatDate(contract.startDate)}
                                            </div>
                                            {contract.endDate && (
                                                <div className="text-sm text-muted-foreground">
                                                    au {workContractUtils.formatDate(contract.endDate)}
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {contract.annualSalary ? workContractUtils.formatAmount(contract.annualSalary) : '-'}
                                    </TableCell>
                                    <TableCell>
                                        {workContractUtils.formatAmount(contract.annualCost)}
                                    </TableCell>
                                    <TableCell>
                                        {workContractUtils.formatAmount(contract.dailyCost)}
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <div>{contract.weeklyHours}</div>
                                            {contract.hasRTT && (
                                                <Badge variant="secondary" className="text-xs">
                                                    RTT
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {contract.documents && contract.documents.length > 0 ? (
                                            <div className="flex items-center space-x-2">
                                                <span className="text-sm">{contract.documents.length} document{contract.documents.length > 1 ? 's' : ''}</span>
                                                <div className="flex space-x-1">
                                                    {contract.documents.map((docId, index) => (
                                                        <Button
                                                            key={docId}
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={async () => {
                                                                try {
                                                                    const response = await fetchAPI(`/edrm-storage/files/${docId}/download`);
                                                                    if (response.ok) {
                                                                        const data = await response.json();
                                                                        if (data.success && data.data.url) {
                                                                            const a = document.createElement('a');
                                                                            a.href = data.data.url;
                                                                            a.download = data.data.filename || `document-${index + 1}`;
                                                                            a.target = '_blank';
                                                                            document.body.appendChild(a);
                                                                            a.click();
                                                                            document.body.removeChild(a);
                                                                        }
                                                                    }
                                                                } catch (error) {
                                                                    console.error('Erreur lors du téléchargement:', error);
                                                                }
                                                            }}
                                                            title={`Télécharger le document ${index + 1}`}
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">Aucun</span>
                                        )}
                                    </TableCell>
                                    {showActions && (
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end space-x-2">
                                                {onEdit && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onEdit(contract)}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                {onDelete && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onDelete(contract)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    )}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
