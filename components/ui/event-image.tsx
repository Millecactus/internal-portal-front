'use client'

import * as React from "react"
import Image from "next/image"
import { fetchAPI } from "@/lib/api-request-utils"

interface EventImageProps {
    imageFileId?: string
    imageUrl?: string // Fallback pour l'ancien modèle
    eventName: string
    className?: string
    fill?: boolean
    width?: number
    height?: number
}

export function EventImage({
    imageFileId,
    imageUrl,
    eventName,
    className = "rounded-md object-cover",
    fill = false,
    width,
    height
}: EventImageProps) {
    const [imageSrc, setImageSrc] = React.useState<string | null>(null)
    const [isLoading, setIsLoading] = React.useState(true)
    const [hasError, setHasError] = React.useState(false)

    // Fonction pour récupérer l'URL de l'image depuis l'API
    const fetchImageUrl = async (fileId: string) => {
        try {
            setIsLoading(true)
            setHasError(false)
            const response = await fetchAPI(`/edrm-storage/files/${fileId}/download`)
            if (response.ok) {
                const data = await response.json()
                if (data.success && data.data.url) {
                    setImageSrc(data.data.url)
                    return
                }
            }
            // Si l'API échoue, on marque l'erreur
            setHasError(true)
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'URL de l\'image:', error)
            setHasError(true)
        } finally {
            setIsLoading(false)
        }
    }

    // Déterminer quelle source utiliser
    React.useEffect(() => {
        if (imageFileId) {
            // Nouveau modèle : utiliser imageFileId
            fetchImageUrl(imageFileId)
        } else if (imageUrl) {
            // Ancien modèle : utiliser imageUrl directement
            setImageSrc(imageUrl)
            setIsLoading(false)
            setHasError(false)
        } else {
            // Aucune image : on reste en mode loading pour afficher le placeholder
            setIsLoading(false)
            setHasError(true)
        }
    }, [imageFileId, imageUrl])

    // Si on a une image à afficher
    if (imageSrc) {
        return (
            <div className="relative w-full h-full">
                <Image
                    src={imageSrc}
                    alt={eventName || "Image d'événement"}
                    className={className}
                    {...(fill ? { fill } : { width: width || 40, height: height || 40 })}
                />
            </div>
        )
    }

    // Placeholder pendant le chargement ou en cas d'erreur
    return (
        <div className="relative w-full h-full">
            <div
                className={`bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-md flex items-center justify-center ${className}`}
                style={{ width: width || 40, height: height || 40 }}
            >
                {isLoading ? (
                    // Placeholder de chargement
                    <div className="flex flex-col items-center gap-2 text-gray-500 dark:text-gray-400">
                        <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-xs">Chargement...</span>
                    </div>
                ) : hasError ? (
                    // Placeholder d'erreur ou pas d'image
                    <div className="flex flex-col items-center gap-2 text-gray-500 dark:text-gray-400">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-xs">Aucune image</span>
                    </div>
                ) : null}
            </div>
        </div>
    )
}
