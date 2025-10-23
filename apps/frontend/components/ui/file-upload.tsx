'use client'

import * as React from "react"
import Image from "next/image"
import { Upload, X, File, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useFileUpload } from "@/hooks/use-file-upload"
import { Progress } from "@/components/ui/progress"
import { getEntityFileConfig, validateFile, formatFileSize } from "@/lib/file-upload-config"
import { fetchAPI } from "@/lib/api-request-utils"

interface FileUploadProps {
    value?: string
    onChange: (fileId: string | null) => void
    accept?: string
    maxSize?: number // en bytes
    className?: string
    disabled?: boolean
    placeholder?: string
    entityName?: string
    tenantId?: string
}

interface UploadedFile {
    id: string
    name: string
    size: number
    type: string
    url?: string
}

export function FileUpload({
    value,
    onChange,
    accept = "image/*",
    maxSize = 10 * 1024 * 1024, // 10MB par défaut
    className,
    disabled = false,
    placeholder = "Glissez-déposez un fichier ou cliquez pour sélectionner",
    entityName = "default",
    tenantId = "default"
}: FileUploadProps) {
    const [isDragOver, setIsDragOver] = React.useState(false)
    const [uploadedFile, setUploadedFile] = React.useState<UploadedFile | null>(null)
    const [imageUrl, setImageUrl] = React.useState<string | null>(null)
    const fileInputRef = React.useRef<HTMLInputElement>(null)

    const { uploadFile, isUploading, progress, error, resetUpload } = useFileUpload()

    // Fonction pour détecter le type MIME à partir de l'extension du fichier
    const getMimeTypeFromFilename = (filename: string): string => {
        const extension = filename.toLowerCase().split('.').pop()
        const mimeTypes: { [key: string]: string } = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'webp': 'image/webp',
            'svg': 'image/svg+xml',
            'bmp': 'image/bmp',
            'ico': 'image/x-icon',
            'tiff': 'image/tiff',
            'pdf': 'application/pdf',
            'doc': 'application/msword',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'txt': 'text/plain',
            'zip': 'application/zip'
        }
        return mimeTypes[extension || ''] || 'application/octet-stream'
    }

    // Fonction pour récupérer les métadonnées du fichier
    const fetchFileMetadata = async (fileId: string): Promise<UploadedFile | null> => {
        try {
            console.log('🔍 Récupération des métadonnées pour le fichier:', fileId)
            const response = await fetchAPI(`/edrm-storage/files/${fileId}/download`)
            if (response.ok) {
                const data = await response.json()
                console.log('📄 Réponse API complète:', data)
                if (data.success && data.data) {
                    const filename = data.data.filename || `Fichier ${fileId.slice(-8)}`
                    const detectedMimeType = getMimeTypeFromFilename(filename)
                    const apiMimeType = data.data.contentType || 'application/octet-stream'

                    // Utiliser le type MIME détecté à partir du nom de fichier si l'API retourne un type générique
                    const finalMimeType = (apiMimeType === 'application/octet-stream' && detectedMimeType !== 'application/octet-stream')
                        ? detectedMimeType
                        : apiMimeType

                    const fileMetadata: UploadedFile = {
                        id: fileId,
                        name: filename,
                        size: data.data.size || 0,
                        type: finalMimeType,
                        url: data.data.url
                    }

                    console.log('📋 Métadonnées du fichier:', fileMetadata)
                    console.log('🖼️ URL de l\'image:', data.data.url)
                    console.log('🎯 Type API:', apiMimeType)
                    console.log('🎯 Type détecté:', detectedMimeType)
                    console.log('🎯 Type final:', finalMimeType)
                    console.log('✅ Est-ce une image?', fileMetadata.type.startsWith('image/'))

                    // Récupérer l'URL si c'est une image
                    if (data.data.url && fileMetadata.type.startsWith('image/')) {
                        console.log('🖼️ Définition de l\'URL de l\'image:', data.data.url)
                        setImageUrl(data.data.url)
                    } else {
                        console.log('❌ Pas d\'URL ou pas une image')
                    }

                    return fileMetadata
                }
            } else {
                console.error('❌ Erreur de réponse API:', response.status, response.statusText)
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des métadonnées du fichier:', error)
        }

        // Fallback si l'API échoue
        return {
            id: fileId,
            name: `Fichier ${fileId.slice(-8)}`,
            size: 0,
            type: 'application/octet-stream'
        }
    }

    // Initialiser avec la valeur existante si c'est un ID de fichier
    React.useEffect(() => {
        if (value && !uploadedFile) {
            // Récupérer les métadonnées du fichier depuis l'API
            fetchFileMetadata(value).then((metadata) => {
                if (metadata) {
                    setUploadedFile(metadata)
                }
            })
        }
    }, [value, uploadedFile])

    const handleFileSelect = async (file: File) => {
        // Utiliser la configuration de l'entité si disponible
        const entityConfig = getEntityFileConfig(entityName)
        const effectiveAccept = entityConfig?.accept || accept
        const effectiveMaxSize = entityConfig?.maxSize || maxSize

        // Validation du fichier
        const validation = validateFile(file, {
            accept: effectiveAccept,
            maxSize: effectiveMaxSize,
            entityName,
            description: entityConfig?.description || 'fichier'
        })

        if (!validation.isValid) {
            resetUpload()
            return
        }

        try {
            const result = await uploadFile(file, entityName, tenantId)

            if (result) {
                console.log('📤 Upload réussi:', result)

                // Détecter le type MIME à partir du nom de fichier
                const detectedMimeType = getMimeTypeFromFilename(result.fileName)
                const finalMimeType = (result.mimeType === 'application/octet-stream' && detectedMimeType !== 'application/octet-stream')
                    ? detectedMimeType
                    : result.mimeType

                const uploadedFileData: UploadedFile = {
                    id: result.fileId,
                    name: result.fileName,
                    size: result.fileSize,
                    type: finalMimeType,
                    url: result.url
                }

                console.log('📋 Données du fichier uploadé:', uploadedFileData)
                setUploadedFile(uploadedFileData)
                onChange(result.fileId)

                // Récupérer l'URL de l'image via l'API après l'upload pour s'assurer d'avoir la bonne URL
                if (finalMimeType.startsWith('image/')) {
                    console.log('🖼️ Récupération de l\'URL de l\'image via l\'API...')
                    fetchFileMetadata(result.fileId).then((metadata) => {
                        if (metadata && metadata.url) {
                            console.log('✅ URL de l\'image récupérée:', metadata.url)
                            setImageUrl(metadata.url)
                        }
                    })
                }
            }

        } catch (err) {
            console.error('Erreur upload:', err)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)

        if (disabled) return

        const files = Array.from(e.dataTransfer.files)
        if (files.length > 0) {
            handleFileSelect(files[0])
        }
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        if (!disabled) {
            setIsDragOver(true)
        }
    }

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
    }

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (files && files.length > 0) {
            handleFileSelect(files[0])
        }
    }

    const handleRemoveFile = () => {
        setUploadedFile(null)
        onChange(null)
        resetUpload()
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const openFileDialog = () => {
        fileInputRef.current?.click()
    }

    if (uploadedFile) {
        console.log('🎨 Rendu du fichier uploadé:', uploadedFile)
        console.log('🖼️ imageUrl state:', imageUrl)
        console.log('🔗 uploadedFile.url:', uploadedFile.url)
        console.log('🎯 Type de fichier:', uploadedFile.type)
        console.log('✅ Est-ce une image?', uploadedFile.type.startsWith('image/'))
        console.log('🖼️ URL disponible?', !!(imageUrl || uploadedFile.url))

        return (
            <div className={cn("space-y-2", className)}>
                <div className="flex items-center gap-3 p-3 border rounded-lg bg-secondary/50">
                    {uploadedFile.type.startsWith('image/') && (imageUrl || uploadedFile.url) ? (
                        <Image
                            src={(imageUrl || uploadedFile.url) as string}
                            alt={uploadedFile.name}
                            width={32}
                            height={32}
                            className="h-8 w-8 rounded object-cover"
                            onLoad={() => console.log('✅ Image chargée avec succès:', imageUrl || uploadedFile.url)}
                        />
                    ) : (
                        <File className="h-8 w-8 text-gray-500" />
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{uploadedFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                            {formatFileSize(uploadedFile.size)}
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleRemoveFile}
                        disabled={disabled}
                        className="h-8 w-8"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
                {error && (
                    <p className="text-sm text-red-600">{error}</p>
                )}
            </div>
        )
    }

    return (
        <div className={cn("space-y-2", className)}>
            <div
                className={cn(
                    "border-2 border-dashed rounded-lg p-6 text-center transition-colors",
                    isDragOver && !disabled
                        ? "border-primary bg-primary/5"
                        : "border-muted-foreground/25 hover:border-muted-foreground/50",
                    disabled && "opacity-50 cursor-not-allowed"
                )}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground mb-2">
                    {placeholder}
                </p>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={openFileDialog}
                    disabled={disabled || isUploading}
                >
                    {isUploading ? "Upload en cours..." : "Sélectionner un fichier"}
                </Button>
                {isUploading && (
                    <div className="mt-3 space-y-2">
                        <Progress value={progress} className="w-full" />
                        <p className="text-xs text-muted-foreground text-center">
                            {progress}% terminé
                        </p>
                    </div>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={accept}
                    onChange={handleFileInputChange}
                    className="hidden"
                    disabled={disabled}
                />
            </div>
            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}
        </div>
    )
}
