'use client'

import * as React from "react"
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

    // Fonction pour récupérer l'URL de l'image
    const fetchImageUrl = async (fileId: string) => {
        try {
            const response = await fetchAPI(`/edrm-storage/files/${fileId}/download`)
            if (response.ok) {
                const data = await response.json()
                if (data.success && data.data.url) {
                    setImageUrl(data.data.url)
                }
            }
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'URL de l\'image:', error)
        }
    }

    // Initialiser avec la valeur existante si c'est un ID de fichier
    React.useEffect(() => {
        if (value && !uploadedFile) {
            // Ici on pourrait récupérer les infos du fichier depuis l'API
            setUploadedFile({
                id: value,
                name: "Fichier existant",
                size: 0,
                type: "image/*"
            })
            // Récupérer l'URL de l'image
            fetchImageUrl(value)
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
                const uploadedFileData: UploadedFile = {
                    id: result.fileId,
                    name: result.fileName,
                    size: result.fileSize,
                    type: result.mimeType
                }

                setUploadedFile(uploadedFileData)
                onChange(result.fileId)
                // Récupérer l'URL de l'image après l'upload
                fetchImageUrl(result.fileId)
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
        return (
            <div className={cn("space-y-2", className)}>
                <div className="flex items-center gap-3 p-3 border rounded-lg bg-secondary/50">
                    {uploadedFile.type.startsWith('image/') && imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={uploadedFile.name}
                            className="h-8 w-8 rounded object-cover"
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
