'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, Euro, Clock, Download, Edit, Trash2 } from 'lucide-react';
import { WorkContract, workContractUtils } from '@/lib/work-contract-api';

interface WorkContractCardProps {
    contract: WorkContract;
    onEdit?: () => void;
    onDelete?: () => void;
    onDownload?: () => void;
    showActions?: boolean;
}

export function WorkContractCard({
    contract,
    onEdit,
    onDelete,
    onDownload,
    showActions = true
}: WorkContractCardProps) {
    const status = workContractUtils.getContractStatus(contract);
    const statusColor = workContractUtils.getStatusColor(status);

    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <CardTitle className="text-lg">{contract.contractType}</CardTitle>
                    </div>
                    <Badge className={statusColor}>
                        {status}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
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

                {/* Coûts */}
                <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">Annuel</p>
                        <p className="font-medium">{workContractUtils.formatAmount(contract.annualCost)}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Mensuel</p>
                        <p className="font-medium">{workContractUtils.formatAmount(contract.monthlyCost)}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Journalier</p>
                        <p className="font-medium">{workContractUtils.formatAmount(contract.dailyCost)}</p>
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

                {/* Notes */}
                {contract.notes && (
                    <div className="text-sm">
                        <p className="text-muted-foreground mb-1">Notes :</p>
                        <p className="text-sm bg-muted p-2 rounded">{contract.notes}</p>
                    </div>
                )}

                {/* Actions */}
                {showActions && (
                    <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                        {contract.documents && contract.documents.length > 0 && onDownload && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onDownload}
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Document
                            </Button>
                        )}
                        {onEdit && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onEdit}
                            >
                                <Edit className="h-4 w-4 mr-2" />
                                Modifier
                            </Button>
                        )}
                        {!contract.isActive && onDelete && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onDelete}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Supprimer
                            </Button>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
