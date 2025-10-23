/**
 * Constantes partagées entre frontend et API
 */

// Statuts communs
export const STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

// Priorités
export const PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;

// Types de contrats
export const CONTRACT_TYPE = {
  CDI: 'CDI',
  CDD: 'CDD',
  APPRENTICESHIP: 'Contrat d\'apprentissage',
  PROFESSIONAL: 'Contrat pro',
  INTERNSHIP: 'Stage',
  FREELANCE: 'Freelance',
} as const;

// Types de temps de travail
export const WORK_TIME_TYPE = {
  HOURS_35: '35h',
  HOURS_37_5: '37.5h',
  DAYS_FORFAIT: 'Forfait jours',
} as const;

// Types de facturation
export const BILLING_TYPE = {
  TIME_AND_MATERIALS: 'TIME_AND_MATERIALS',
  FIXED_PRICE: 'FIXED_PRICE',
} as const;

// Types de travail
export const WORK_TYPE = {
  DEVELOPMENT: 'DEVELOPMENT',
  TESTING: 'TESTING',
  REVIEW: 'REVIEW',
  MEETING: 'MEETING',
  DOCUMENTATION: 'DOCUMENTATION',
  OTHER: 'OTHER',
} as const;

// Statuts de projet
export const PROJECT_STATUS = {
  PLANNING: 'PLANNING',
  IN_PROGRESS: 'IN_PROGRESS',
  ON_HOLD: 'ON_HOLD',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

// Statuts de tâche
export const TASK_STATUS = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  REVIEW: 'REVIEW',
  TESTING: 'TESTING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

// Statuts d'utilisateur de projet
export const PROJECT_USER_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  COMPLETED: 'COMPLETED',
} as const;

// Statuts d'actif
export const ASSET_STATUS = {
  ORDERED: 'ORDERED',
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
  INCIDENT: 'INCIDENT',
} as const;

// Configuration de pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// Configuration de tri
export const SORT_ORDER = {
  ASC: 'asc',
  DESC: 'desc',
} as const;

// Formats de date
export const DATE_FORMATS = {
  ISO: 'YYYY-MM-DD',
  ISO_DATETIME: 'YYYY-MM-DDTHH:mm:ss',
  FRENCH: 'DD/MM/YYYY',
  FRENCH_DATETIME: 'DD/MM/YYYY HH:mm',
} as const;

// Types MIME autorisés pour les fichiers
export const ALLOWED_MIME_TYPES = {
  IMAGES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  DOCUMENTS: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  SPREADSHEETS: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  PRESENTATIONS: ['application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
} as const;

// Tailles de fichier maximales (en bytes)
export const MAX_FILE_SIZES = {
  IMAGE: 5 * 1024 * 1024, // 5MB
  DOCUMENT: 10 * 1024 * 1024, // 10MB
  SPREADSHEET: 10 * 1024 * 1024, // 10MB
  PRESENTATION: 10 * 1024 * 1024, // 10MB
} as const;

// Codes d'erreur API
export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
} as const;

// Messages d'erreur
export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'Ce champ est requis',
  INVALID_EMAIL: 'Format d\'email invalide',
  INVALID_DATE: 'Format de date invalide',
  INVALID_NUMBER: 'Format de nombre invalide',
  FILE_TOO_LARGE: 'Le fichier est trop volumineux',
  INVALID_FILE_TYPE: 'Type de fichier non autorisé',
  UNAUTHORIZED: 'Accès non autorisé',
  NOT_FOUND: 'Ressource non trouvée',
  INTERNAL_ERROR: 'Erreur interne du serveur',
} as const;

// Configuration des couleurs pour les statuts
export const STATUS_COLORS = {
  [STATUS.ACTIVE]: 'green',
  [STATUS.INACTIVE]: 'gray',
  [STATUS.PENDING]: 'yellow',
  [STATUS.COMPLETED]: 'blue',
  [STATUS.CANCELLED]: 'red',
} as const;

// Configuration des couleurs pour les priorités
export const PRIORITY_COLORS = {
  [PRIORITY.LOW]: 'green',
  [PRIORITY.MEDIUM]: 'yellow',
  [PRIORITY.HIGH]: 'orange',
  [PRIORITY.CRITICAL]: 'red',
} as const;


