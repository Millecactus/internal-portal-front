import { z } from 'zod';

/**
 * Schémas de validation communs
 */

// Validation pour les IDs MongoDB
export const mongoIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID MongoDB invalide');

// Validation pour les emails
export const emailSchema = z.string().email('Format d\'email invalide');

// Validation pour les noms
export const nameSchema = z.string().min(1, 'Le nom est requis').max(100, 'Le nom est trop long');

// Validation pour les dates
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format de date invalide (YYYY-MM-DD)');

// Validation pour les dates avec heure
export const dateTimeSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, 'Format de date/heure invalide');

// Validation pour les montants
export const amountSchema = z.number().min(0, 'Le montant doit être positif');

// Validation pour les pourcentages
export const percentageSchema = z.number().min(0, 'Le pourcentage doit être positif').max(100, 'Le pourcentage ne peut pas dépasser 100%');

// Validation pour la pagination
export const paginationSchema = z.object({
  page: z.number().int().min(1, 'La page doit être supérieure à 0').optional(),
  limit: z.number().int().min(1, 'La limite doit être supérieure à 0').max(100, 'La limite ne peut pas dépasser 100').optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// Validation pour la recherche
export const searchSchema = z.object({
  search: z.string().optional(),
  ...paginationSchema.shape,
});

// Validation pour les statuts
export const statusSchema = z.enum(['ACTIVE', 'INACTIVE', 'PENDING', 'COMPLETED', 'CANCELLED']);

// Validation pour les priorités
export const prioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);

// Validation pour les types de contrats
export const contractTypeSchema = z.enum(['CDI', 'CDD', 'Contrat d\'apprentissage', 'Contrat pro', 'Stage', 'Freelance']);

// Validation pour les types de temps de travail
export const workTimeTypeSchema = z.enum(['35h', '37.5h', 'Forfait jours']);

// Validation pour les types de facturation
export const billingTypeSchema = z.enum(['TIME_AND_MATERIALS', 'FIXED_PRICE']);

// Validation pour les types de travail
export const workTypeSchema = z.enum(['DEVELOPMENT', 'TESTING', 'REVIEW', 'MEETING', 'DOCUMENTATION', 'OTHER']);

/**
 * Fonctions utilitaires de validation
 */

/**
 * Valide un ID MongoDB
 */
export function isValidMongoId(id: string): boolean {
  return mongoIdSchema.safeParse(id).success;
}

/**
 * Valide un email
 */
export function isValidEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

/**
 * Valide une date
 */
export function isValidDate(date: string): boolean {
  return dateSchema.safeParse(date).success;
}

/**
 * Valide une date avec heure
 */
export function isValidDateTime(dateTime: string): boolean {
  return dateTimeSchema.safeParse(dateTime).success;
}

/**
 * Valide un montant
 */
export function isValidAmount(amount: number): boolean {
  return amountSchema.safeParse(amount).success;
}

/**
 * Valide un pourcentage
 */
export function isValidPercentage(percentage: number): boolean {
  return percentageSchema.safeParse(percentage).success;
}

/**
 * Valide les paramètres de pagination
 */
export function validatePagination(params: any) {
  return paginationSchema.safeParse(params);
}

/**
 * Valide les paramètres de recherche
 */
export function validateSearch(params: any) {
  return searchSchema.safeParse(params);
}

/**
 * Nettoie et valide les paramètres de recherche
 */
export function sanitizeSearchParams(params: any) {
  const result = validateSearch(params);
  if (!result.success) {
    throw new Error(`Paramètres de recherche invalides: ${result.error.message}`);
  }
  return result.data;
}

/**
 * Nettoie et valide les paramètres de pagination
 */
export function sanitizePaginationParams(params: any) {
  const result = validatePagination(params);
  if (!result.success) {
    throw new Error(`Paramètres de pagination invalides: ${result.error.message}`);
  }
  return result.data;
}


