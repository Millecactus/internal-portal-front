'use client'

import { useState, useEffect } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { fetchAPI } from '@/lib/api-request-utils'

interface ProfileAvatarProps {
    user: {
        firstname: string
        lastname: string
        email: string
        avatar?: string
    }
    className?: string
    size?: 'sm' | 'md' | 'lg'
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

export function ProfileAvatar({ user, className = "h-8 w-8 rounded-lg", size = 'md' }: ProfileAvatarProps) {
    const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchProfilePhoto = async () => {
            try {
                setIsLoading(true)

                // Récupérer les informations de la photo de profil
                const response = await fetchAPI('/user-internal/profile/photo')

                if (response.ok) {
                    const data: ProfilePhotoData = await response.json()

                    if (data.file && data.file._id) {
                        // Récupérer l'URL de téléchargement depuis edrm-storage
                        const downloadResponse = await fetchAPI(`/edrm-storage/files/${data.file._id}/download`)

                        if (downloadResponse.ok) {
                            const downloadData = await downloadResponse.json()

                            if (downloadData.success && downloadData.data.url) {
                                setProfilePhotoUrl(downloadData.data.url)
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('Erreur lors de la récupération de la photo de profil:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchProfilePhoto()
    }, [])

    return (
        <Avatar className={className}>
            <AvatarImage
                src={profilePhotoUrl || user.avatar}
                alt={`${user.firstname} ${user.lastname}`}
                onError={() => setProfilePhotoUrl(null)}
            />
            <AvatarFallback className="rounded-lg">
                {user.firstname.charAt(0)}{user.lastname.charAt(0)}
            </AvatarFallback>
        </Avatar>
    )
}
