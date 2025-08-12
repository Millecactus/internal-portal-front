import MD5 from 'crypto-js/md5';

/**
 * Dictionnaire des rôles disponibles dans l'application
 * Utilisé pour la gestion des autorisations et l'affichage
 */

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

// Fonction pour créer un hash MD5 (compatible avec le backend)
function simpleHash(str: string, salt: string): string {
    return MD5(str + salt).toString();
}

/**
 * Vérifie si un utilisateur possède une permission spécifique
 * @param user - L'utilisateur
 * @param permission - La permission à vérifier
 * @returns boolean indiquant si l'utilisateur possède la permission
 */
export async function hasPermission(user: User, permission: string): Promise<boolean> {
    if (!Array.isArray(user.permissions)) return false;
    const hashedPermission = simpleHash(permission, user.firstname);
    console.log("Checking permission:", permission);
    console.log("Hashed permission:", hashedPermission);
    console.log("User permissions:", user.permissions);
    return user.permissions.includes(hashedPermission);
}

/**
 * Vérifie si un utilisateur possède un rôle spécifique
 * @param user - L'utilisateur
 * @param requiredRole - Rôle requis pour l'accès
 * @returns boolean indiquant si l'utilisateur possède le rôle requis
 */
export async function hasRole(user: User, requiredRole: Role): Promise<boolean> {
    if (!Array.isArray(user.roles)) return false;
    const hashedRole = simpleHash(requiredRole, user.firstname);
    return user.roles.includes(hashedRole);
}

/**
 * Vérifie si un utilisateur possède au moins un des rôles spécifiés
 * @param user - L'utilisateur
 * @param requiredRoles - Tableau des rôles dont au moins un est requis
 * @returns boolean indiquant si l'utilisateur possède au moins un des rôles requis
 */
export async function hasAnyRole(user: User, requiredRoles: Role[]): Promise<boolean> {
    if (!Array.isArray(user.roles)) return false;
    const roleChecks = await Promise.all(requiredRoles.map(role => hasRole(user, role)));
    return roleChecks.some(hasRole => hasRole);
}