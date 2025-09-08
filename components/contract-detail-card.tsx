'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, Euro, Clock, Download, Edit, Trash2 } from 'lucide-react';
import { WorkContract, workContractUtils } from '@/lib/work-contract-api';
import { fetchAPI } from '@/lib/api-request-utils';

interface ContractDetailCardProps {
    contract: WorkContract;
    onEdit?: () => void;
    onDelete?: () => void;
    showActions?: boolean;
}

export function ContractDetailCard({
    contract,
    onEdit,
    onDelete,
    showActions = true
}: ContractDetailCardProps) {
    const status = workContractUtils.getContractStatus(contract);
    const statusColor = workContractUtils.getStatusColor(status);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Contrat actuel
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Type de contrat</p>
                        <Badge variant="outline" className="mt-1">
                            {contract.contractType}
                        </Badge>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Date de début</p>
                        <p className="text-lg">{workContractUtils.formatDate(contract.startDate)}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Coût mensuel</p>
                        <p className="text-lg">{workContractUtils.formatAmount(contract.monthlyCost)}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Temps de travail</p>
                        <p className="text-lg">{contract.weeklyHours}</p>
                    </div>
                </div>

                {contract.endDate && (
                    <div className="mt-4">
                        <p className="text-sm font-medium text-muted-foreground">Date de fin</p>
                        <p className="text-lg">{workContractUtils.formatDate(contract.endDate)}</p>
                    </div>
                )}

                {contract.notes && (
                    <div className="mt-4">
                        <p className="text-sm font-medium text-muted-foreground">Notes</p>
                        <p className="text-sm bg-muted p-2 rounded">{contract.notes}</p>
                    </div>
                )}

                {contract.documents && contract.documents.length > 0 && (
                    <div className="mt-4">
                        <p className="text-sm font-medium text-muted-foreground mb-2">Documents :</p>
                        <div className="space-y-2">
                            {contract.documents.map((documentId, index) => (
                                <div key={documentId} className="flex items-center justify-between p-2 border rounded">
                                    <span className="text-sm">Document {index + 1}</span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={async () => {
                                            try {
                                                const response = await fetchAPI(`/edrm-storage/files/${documentId}/download`);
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
                                    >
                                        <Download className="h-4 w-4 mr-2" />
                                        Télécharger
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {showActions && (
                    <div className="flex items-center space-x-2 mt-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onEdit}
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
