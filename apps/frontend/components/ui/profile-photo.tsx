'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { fetchAPI } from '@/lib/api-request-utils'

interface ProfilePhotoProps {
    className?: string
    width?: number
    height?: number
    fallbackSrc?: string
    alt?: string
}

interface ProfilePhotoData {
    file: {
        _id: string
        filename: string
        contentType: string
        size: number
    }
    user: {
        firstname: string
        lastname: string
        email: string
    }
}

export function ProfilePhoto({
    className = "w-16 h-16 rounded-full flex-shrink-0",
    width = 64,
    height = 64,
    fallbackSrc = "/avatar.png",
    alt = "Photo de profil"
}: ProfilePhotoProps) {
    const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        const fetchProfilePhoto = async () => {
            try {
                setIsLoading(true)
                setError(false)

                console.log('🔍 Récupération de la photo de profil...')

                // Récupérer les informations de la photo de profil
                console.log('🔍 Appel à /user-internal/profile/photo...')
                const response = await fetchAPI('/user-internal/profile/photo')
                console.log('📡 Réponse de /user-internal/profile/photo:', response.status, response.statusText)

                if (response.ok) {
                    const data: ProfilePhotoData = await response.json()
                    console.log('📸 Données de la photo de profil:', data)

                    if (data.file && data.file._id) {
                        console.log('📁 Fichier trouvé:', data.file)
                        // Récupérer l'URL de téléchargement depuis edrm-storage
                        console.log('🔗 Appel à /edrm-storage/files/' + data.file._id + '/download...')
                        const downloadResponse = await fetchAPI(`/edrm-storage/files/${data.file._id}/download`)
                        console.log('📡 Réponse de téléchargement:', downloadResponse.status, downloadResponse.statusText)

                        if (downloadResponse.ok) {
                            const downloadData = await downloadResponse.json()
                            console.log('🔗 URL de téléchargement:', downloadData)

                            if (downloadData.success && downloadData.data.url) {
                                setProfilePhotoUrl(downloadData.data.url)
                                console.log('✅ Photo de profil chargée:', downloadData.data.url)
                            } else {
                                console.log('❌ Pas d\'URL dans la réponse de téléchargement:', downloadData)
                                setError(true)
                            }
                        } else {
                            console.error('❌ Erreur lors du téléchargement:', downloadResponse.status, downloadResponse.statusText)
                            setError(true)
                        }
                    } else {
                        console.log('❌ Pas de fichier de photo de profil dans les données:', data)
                        setError(true)
                    }
                } else {
                    console.error('❌ Erreur lors de la récupération de la photo:', response.status)
                    setError(true)
                }
            } catch (error) {
                console.error('❌ Erreur lors de la récupération de la photo de profil:', error)
                setError(true)
            } finally {
                setIsLoading(false)
            }
        }

        fetchProfilePhoto()
    }, [])

    // Afficher un placeholder pendant le chargement
    if (isLoading) {
        return (
            <div className={`${className} bg-muted animate-pulse`} style={{ width, height }}>
                <div className="w-full h-full rounded-full bg-muted-foreground/20"></div>
            </div>
        )
    }

    // Afficher la vraie photo de profil ou le fallback
    const finalSrc = profilePhotoUrl || fallbackSrc
    console.log('🎨 Affichage de l\'image avec URL:', finalSrc)
    console.log('🖼️ Photo de profil disponible?', !!profilePhotoUrl)
    console.log('🔄 Utilisation du fallback?', !profilePhotoUrl)

    return (
        <Image
            src={finalSrc}
            alt={alt}
            width={width}
            height={height}
            className={className}
            onLoad={() => console.log('✅ Image de profil chargée avec succès:', finalSrc)}
            onError={(e) => {
                console.error('❌ Erreur de chargement de l\'image de profil:', e)
                console.error('URL qui a échoué:', finalSrc)
                setError(true)
            }}
        />
    )
}
