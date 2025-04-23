/**
 * Dictionnaire des rôles disponibles dans l'application
 * Utilisé pour la gestion des autorisations et l'affichage
 */
import md5 from 'md5';

export const ROLES = {
    ADMIN: 'Admin',
    USER: 'User',
} as const;

export const PERMISSIONS = {
    ADMIN_ACCESS: 'Admin_Access',
    ADMIN_QUESTMANAGEMENT: 'Admin_QuestManagement',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

interface User {
    firstname: string;
    roles: string[];  // Tableau de rôles hashés (MD5)
    permissions: string[];  // Tableau de permissions hashées (MD5)
}

/**
 * Vérifie si un utilisateur possède une permission spécifique
 * @param user - L'utilisateur
 * @param permission - La permission à vérifier
 * @returns boolean indiquant si l'utilisateur possède la permission
 */
export function hasPermission(user: User, permission: string): boolean {
    if (!Array.isArray(user.permissions)) return false;
    const hashedPermission = md5(permission + user.firstname);
    return user.permissions.includes(hashedPermission);
}

/**
 * Vérifie si un utilisateur possède un rôle spécifique
 * @param user - L'utilisateur
 * @param requiredRole - Rôle requis pour l'accès
 * @returns boolean indiquant si l'utilisateur possède le rôle requis
 */
export function hasRole(user: User, requiredRole: Role): boolean {
    if (!Array.isArray(user.roles)) return false;
    const hashedRole = md5(requiredRole + user.firstname);
    return user.roles.includes(hashedRole);
}

/**
 * Vérifie si un utilisateur possède au moins un des rôles spécifiés
 * @param user - L'utilisateur
 * @param requiredRoles - Tableau des rôles dont au moins un est requis
 * @returns boolean indiquant si l'utilisateur possède au moins un des rôles requis
 */
export function hasAnyRole(user: User, requiredRoles: Role[]): boolean {
    if (!Array.isArray(user.roles)) return false;
    return requiredRoles.some(role => hasRole(user, role));
}