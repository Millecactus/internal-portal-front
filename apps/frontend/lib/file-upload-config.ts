// Configuration pour les uploads de fichiers
export interface FileTypeConfig {
    accept: string
    maxSize: number // en bytes
    entityName: string
    description: string
}

export const FILE_TYPE_CONFIGS: Record<string, FileTypeConfig> = {
    // Images
    image: {
        accept: "image/*",
        maxSize: 10 * 1024 * 1024, // 10MB
        entityName: "image",
        description: "Images (JPG, PNG, GIF, WebP, etc.)"
    },

    // Documents
    document: {
        accept: ".pdf,.doc,.docx,.txt,.rtf,.odt",
        maxSize: 25 * 1024 * 1024, // 25MB
        entityName: "document",
        description: "Documents (PDF, Word, TXT, etc.)"
    },

    // Présentations
    presentation: {
        accept: ".ppt,.pptx,.odp,.key",
        maxSize: 50 * 1024 * 1024, // 50MB
        entityName: "presentation",
        description: "Présentations (PowerPoint, Keynote, etc.)"
    },

    // Tableurs
    spreadsheet: {
        accept: ".xls,.xlsx,.ods,.csv",
        maxSize: 20 * 1024 * 1024, // 20MB
        entityName: "spreadsheet",
        description: "Tableurs (Excel, CSV, etc.)"
    },

    // Vidéos
    video: {
        accept: "video/*",
        maxSize: 500 * 1024 * 1024, // 500MB
        entityName: "video",
        description: "Vidéos (MP4, AVI, MOV, etc.)"
    },

    // Audio
    audio: {
        accept: "audio/*",
        maxSize: 50 * 1024 * 1024, // 50MB
        entityName: "audio",
        description: "Fichiers audio (MP3, WAV, etc.)"
    },

    // Archives
    archive: {
        accept: ".zip,.rar,.7z,.tar,.gz",
        maxSize: 100 * 1024 * 1024, // 100MB
        entityName: "archive",
        description: "Archives compressées (ZIP, RAR, etc.)"
    },

    // Code
    code: {
        accept: ".js,.ts,.jsx,.tsx,.py,.java,.cpp,.c,.html,.css,.json,.xml,.sql",
        maxSize: 5 * 1024 * 1024, // 5MB
        entityName: "code",
        description: "Fichiers de code source"
    }
}

// Configuration spécifique par entité
export const ENTITY_FILE_CONFIGS: Record<string, FileTypeConfig> = {
    // Événements
    event: {
        accept: "image/*",
        maxSize: 10 * 1024 * 1024, // 10MB
        entityName: "event",
        description: "Images d'événements"
    },

    // Badges
    badge: {
        accept: "image/*",
        maxSize: 5 * 1024 * 1024, // 5MB
        entityName: "badge",
        description: "Images de badges"
    },

    // Avatars utilisateurs
    avatar: {
        accept: "image/*",
        maxSize: 2 * 1024 * 1024, // 2MB
        entityName: "avatar",
        description: "Photos de profil utilisateur"
    },

    // Documents de candidature
    application: {
        accept: ".pdf,.doc,.docx,.txt",
        maxSize: 15 * 1024 * 1024, // 15MB
        entityName: "application",
        description: "Documents de candidature"
    },

    // CV et lettres de motivation
    cv: {
        accept: ".pdf,.doc,.docx",
        maxSize: 10 * 1024 * 1024, // 10MB
        entityName: "cv",
        description: "CV et lettres de motivation"
    },

    // Assets - Images d'illustration
    asset: {
        accept: "image/*",
        maxSize: 10 * 1024 * 1024, // 10MB
        entityName: "asset",
        description: "Images d'illustration de matériel"
    },

    // Assets - Documents (factures, garanties, etc.)
    "asset-document": {
        accept: ".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png",
        maxSize: 25 * 1024 * 1024, // 25MB
        entityName: "asset-document",
        description: "Documents de matériel (factures, garanties, etc.)"
    }
}

// Fonction utilitaire pour obtenir la configuration d'un type de fichier
export function getFileTypeConfig(type: string): FileTypeConfig | null {
    return FILE_TYPE_CONFIGS[type] || null
}

// Fonction utilitaire pour obtenir la configuration d'une entité
export function getEntityFileConfig(entity: string): FileTypeConfig | null {
    return ENTITY_FILE_CONFIGS[entity] || null
}

// Fonction utilitaire pour valider un fichier selon sa configuration
export function validateFile(file: File, config: FileTypeConfig): { isValid: boolean; error?: string } {
    // Validation du type MIME
    if (config.accept !== "*" && !file.type.match(config.accept.replace(/\./g, '').replace(/,/g, '|'))) {
        return {
            isValid: false,
            error: `Type de fichier non supporté. Types acceptés: ${config.description}`
        }
    }

    // Validation de la taille
    if (file.size > config.maxSize) {
        const maxSizeMB = Math.round(config.maxSize / 1024 / 1024)
        return {
            isValid: false,
            error: `Fichier trop volumineux. Taille maximum: ${maxSizeMB}MB`
        }
    }

    return { isValid: true }
}

// Fonction utilitaire pour formater la taille d'un fichier
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
