'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, FileText, Download, Eye, Upload } from 'lucide-react';
import { fetchAPI } from '@/lib/api-request-utils';
import { useFileUpload } from '@/hooks/use-file-upload';

interface LeaveDocument {
    id: string;
    name: string;
    size: number;
    type: string;
    url?: string;
}

interface LeaveDocumentsProps {
    documents: string[];
    onChange: (documents: string[]) => void;
    disabled?: boolean;
    maxDocuments?: number;
}

export function LeaveDocuments({
    documents,
    onChange,
    disabled = false,
    maxDocuments = 5
}: LeaveDocumentsProps) {
    const [documentList, setDocumentList] = React.useState<LeaveDocument[]>([]);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isDragOver, setIsDragOver] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [documentMetadata, setDocumentMetadata] = React.useState<Map<string, LeaveDocument>>(new Map());

    const { uploadFile, isUploading, progress, error, resetUpload } = useFileUpload();

    // Charger les informations des documents depuis l'API edrm-storage
    const loadDocumentInfo = async (documentId: string): Promise<LeaveDocument> => {
        try {
            const response = await fetchAPI(`/edrm-storage/files/${documentId}/download`);
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data) {
                    return {
                        id: documentId,
                        name: data.data.filename || `Justificatif ${documentId.slice(-8)}`,
                        size: 0, // La taille n'est pas fournie dans la réponse
                        type: data.data.contentType || 'application/pdf',
                        url: data.data.url
                    };
                }
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des infos du document:', error);
        }

        // Fallback si l'API échoue
        const id = String(documentId || '');
        const shortId = id.length > 8 ? id.slice(-8) : id;
        return {
            id: id,
            name: `Justificatif ${shortId}`,
            size: 0,
            type: 'application/pdf',
            url: undefined
        };
    };

    // Charger tous les documents
    React.useEffect(() => {
        const loadDocuments = async () => {
            if (documents.length === 0) {
                setDocumentList([]);
                return;
            }

            setIsLoading(true);
            try {
                // Filtrer les IDs valides
                const validDocuments = documents.filter(id => id && typeof id === 'string' && id.trim() !== '');

                // Charger les infos pour chaque document
                const documentInfos = await Promise.all(
                    validDocuments.map(async (id) => {
                        // Utiliser les métadonnées stockées si disponibles, sinon charger depuis l'API
                        if (documentMetadata.has(id)) {
                            return documentMetadata.get(id)!;
                        } else {
                            const docInfo = await loadDocumentInfo(id);
                            // Stocker les métadonnées pour éviter de recharger
                            setDocumentMetadata(prev => new Map(prev).set(id, docInfo));
                            return docInfo;
                        }
                    })
                );

                setDocumentList(documentInfos);
            } catch (error) {
                console.error('Erreur lors du chargement des documents:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadDocuments();
    }, [documents]);

    // Gérer l'ajout d'un nouveau document
    const handleDocumentAdd = async (file: File) => {
        if (documents.length >= maxDocuments) {
            alert(`Vous ne pouvez pas ajouter plus de ${maxDocuments} justificatifs.`);
            return;
        }

        try {
            const uploadResult = await uploadFile(file, 'leave', 'default');

            // Extraire l'ID du fichier de l'objet retourné
            const fileId = uploadResult?.fileId;

            // Vérifier que fileId est valide
            if (fileId && typeof fileId === 'string' && fileId.trim() !== '' && !documents.includes(fileId)) {
                // Créer un document avec les infos du fichier
                const newDocument: LeaveDocument = {
                    id: fileId,
                    name: uploadResult?.fileName || file.name,
                    size: uploadResult?.fileSize || file.size,
                    type: uploadResult?.mimeType || file.type
                };

                // Stocker les métadonnées
                setDocumentMetadata(prev => new Map(prev).set(fileId, newDocument));

                // Notifier le parent
                onChange([...documents, fileId]);
            } else {
                console.error('ID de fichier invalide retourné par uploadFile:', uploadResult);
            }
        } catch (error) {
            console.error('Erreur lors de l\'upload:', error);
        }
    };

    // Gérer le clic sur la zone d'upload
    const handleUploadClick = () => {
        if (documents.length < maxDocuments && !disabled) {
            fileInputRef.current?.click();
        }
    };

    // Gérer la sélection de fichiers
    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const file = files[0];
            handleDocumentAdd(file);
        }
        // Reset l'input pour permettre la sélection du même fichier
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Gérer le drag and drop
    const handleDragOver = (event: React.DragEvent) => {
        event.preventDefault();
        if (documents.length < maxDocuments && !disabled) {
            setIsDragOver(true);
        }
    };

    const handleDragLeave = (event: React.DragEvent) => {
        event.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (event: React.DragEvent) => {
        event.preventDefault();
        setIsDragOver(false);

        if (documents.length >= maxDocuments || disabled) {
            return;
        }

        const files = event.dataTransfer.files;
        if (files && files.length > 0) {
            const file = files[0];
            handleDocumentAdd(file);
        }
    };

    // Gérer la suppression d'un document
    const handleDocumentRemove = (documentId: string) => {
        // Supprimer les métadonnées
        setDocumentMetadata(prev => {
            const newMap = new Map(prev);
            newMap.delete(documentId);
            return newMap;
        });

        // Notifier le parent
        onChange(documents.filter(id => id !== documentId));
    };

    // Télécharger un document
    const handleDownload = async (documentId: string, fileName: string) => {
        try {
            const response = await fetchAPI(`/edrm-storage/files/${documentId}/download`);
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data.url) {
                    // Utiliser l'URL directe retournée par l'API
                    const a = document.createElement('a');
                    a.href = data.data.url;
                    a.download = data.data.filename || fileName;
                    a.target = '_blank';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                }
            }
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
        }
    };

    // Formater la taille du fichier
    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // Obtenir l'icône selon le type de fichier
    const getFileIcon = (type: string) => {
        if (type.startsWith('image/')) {
            return <Eye className="h-4 w-4" />;
        }
        return <FileText className="h-4 w-4" />;
    };

    return (
        <div className="space-y-4">
            {/* Zone d'upload */}
            {documents.length < maxDocuments && (
                <div>
                    <div
                        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isDragOver
                            ? 'border-primary bg-primary/5'
                            : 'border-muted-foreground/25 hover:border-primary/50'
                            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        onClick={handleUploadClick}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                            Glissez-déposez un justificatif ou cliquez pour sélectionner
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                            {documents.length}/{maxDocuments} justificatifs
                        </p>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={handleFileSelect}
                        className="hidden"
                        disabled={disabled}
                    />

                    <p className="text-sm text-muted-foreground mt-2">
                        Justificatifs acceptés : PDF, DOC, DOCX, JPG, PNG (max 10MB)
                    </p>

                    {isUploading && (
                        <div className="mt-2">
                            <div className="flex items-center space-x-2">
                                <div className="flex-1 bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-primary h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <span className="text-sm text-muted-foreground">{progress}%</span>
                            </div>
                        </div>
                    )}

                    {error && (
                        <p className="text-sm text-red-500 mt-2">
                            Erreur lors de l'upload : {error}
                        </p>
                    )}
                </div>
            )}

            {/* Liste des documents */}
            {documentList.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium">
                        Justificatifs ({documentList.length}/{maxDocuments})
                    </h4>
                    <div className="grid gap-2">
                        {documentList.map((doc) => (
                            <Card key={doc.id} className="p-3">
                                <CardContent className="p-0">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            {getFileIcon(doc.type)}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium truncate" title={doc.name}>
                                                    {doc.name.length > 30 ? `${doc.name.substring(0, 30)}...` : doc.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {formatFileSize(doc.size)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDownload(doc.id, doc.name)}
                                                disabled={disabled}
                                            >
                                                <Download className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDocumentRemove(doc.id)}
                                                disabled={disabled}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Message si aucun document */}
            {documents.length === 0 && !isLoading && (
                <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun justificatif ajouté</p>
                </div>
            )}

            {/* Loading state */}
            {isLoading && (
                <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 mx-auto"></div>
                    <p className="text-sm text-muted-foreground mt-2">Chargement des justificatifs...</p>
                </div>
            )}
        </div>
    );
}
