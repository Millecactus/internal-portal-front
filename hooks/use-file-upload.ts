import { useState } from 'react'
import { fetchAPI } from '@/lib/api-request-utils'

interface UploadProgress {
    isUploading: boolean
    progress: number
    error: string | null
}

interface FileUploadResult {
    fileId: string
    fileName: string
    fileSize: number
    mimeType: string
    url: string
}

export function useFileUpload() {
    const [uploadState, setUploadState] = useState<UploadProgress>({
        isUploading: false,
        progress: 0,
        error: null
    })

    const uploadFile = async (
        file: File,
        entityName: string = 'default',
        entityId: string = 'default',
        tenantId: string = 'default'
    ): Promise<FileUploadResult | null> => {
        setUploadState({
            isUploading: true,
            progress: 0,
            error: null
        })

        try {
            // Étape 1: Initialiser l'upload
            setUploadState(prev => ({ ...prev, progress: 10 }))

            const initResponse = await fetchAPI('/edrm-storage/files/init', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    originalName: file.name,
                    mimeType: file.type,
                    size: file.size,
                    tenantId,
                    entityName,
                    entityId: entityId, // Sera remplacé lors de la création de l'entité
                    provider: 'S3',
                    metadata: {
                        uploadedAt: new Date().toISOString(),
                        uploadedBy: 'user' // À adapter selon votre logique d'authentification
                    }
                })
            })

            if (!initResponse.ok) {
                throw new Error('Erreur lors de l\'initialisation de l\'upload')
            }

            const initData = await initResponse.json()

            if (!initData.success) {
                throw new Error(initData.message || 'Erreur lors de l\'initialisation de l\'upload')
            }

            const { presignedUrl, fileId } = initData.data

            // Étape 2: Upload direct vers S3 via l'URL presignée
            setUploadState(prev => ({ ...prev, progress: 30 }))

            // Upload direct vers S3 - plus efficace car pas de proxy backend
            const uploadResponse = await fetch(presignedUrl, {
                method: 'PUT',
                body: file,
                headers: {
                    'Content-Type': file.type,
                }
            })

            if (!uploadResponse.ok) {
                throw new Error('Erreur lors de l\'upload vers S3')
            }

            // Étape 3: Finaliser l'upload
            setUploadState(prev => ({ ...prev, progress: 80 }))

            const completeResponse = await fetchAPI(`/edrm-storage/files/${fileId}/complete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            })

            if (!completeResponse.ok) {
                throw new Error('Erreur lors de la finalisation de l\'upload')
            }

            const completeData = await completeResponse.json()

            if (!completeData.success) {
                throw new Error(completeData.message || 'Erreur lors de la finalisation de l\'upload')
            }

            setUploadState(prev => ({ ...prev, progress: 100 }))

            const result: FileUploadResult = {
                fileId,
                fileName: file.name,
                fileSize: file.size,
                mimeType: file.type,
                url: completeData.data.url // L'URL de l'image depuis la réponse du complete
            }

            return result

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Erreur lors de l\'upload'
            setUploadState({
                isUploading: false,
                progress: 0,
                error: errorMessage
            })
            console.error('Erreur upload:', err)
            return null
        } finally {
            setUploadState(prev => ({ ...prev, isUploading: false }))
        }
    }

    const resetUpload = () => {
        setUploadState({
            isUploading: false,
            progress: 0,
            error: null
        })
    }

    return {
        uploadFile,
        resetUpload,
        ...uploadState
    }
}
