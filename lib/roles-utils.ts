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
    ADMIN_CONTACTS_ACCESS: 'AdminContacts_Access',
    ADMIN_USERS_ACCESS: 'AdminUsers_Access',
    ADMIN_GROUPS_ACCESS: 'AdminGroups_Access',
    ADMIN_ROLES_ACCESS: 'AdminRoles_Access',
    ADMIN_JOBS_ACCESS: 'AdminJobs_Access',
    ADMIN_CANDIDATES_ACCESS: 'AdminCandidates_Access',
    ADMIN_COOPTATIONS_ACCESS: 'AdminCooptations_Access',
    ADMIN_TESTS_ACCESS: 'AdminTests_Access',
    ADMIN_JOBAPPLICATIONS_ACCESS: 'AdminJobApplications_Access',
    ADMIN_LEAVES_ACCESS: 'AdminLeaves_Access',
    ADMIN_EVENTS_ACCESS: 'AdminEvents_Access',
    ADMIN_BADGES_ACCESS: 'AdminBadges_Access',
    ADMIN_QUEST_ACCESS: 'AdminQuests_Access'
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
    console.log("Checking role:", requiredRole);
    console.log("Hashed role:", hashedRole);
    console.log("User roles:", user.roles);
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

/**
 * Génère une permission basée sur une URL admin
 * @param url - L'URL admin (ex: "/admin/contacts")
 * @returns La permission correspondante (ex: "AdminContacts_Access")
 */
export function getPermissionFromUrl(url: string): string {
    if (url === '/admin') return PERMISSIONS.ADMIN_ACCESS;

    // Extraire le segment après /admin/
    const segment = url.replace('/admin/', '').replace('/admin', '');

    // Convertir en camelCase et ajouter _Access
    const camelCase = segment
        .split('-')
        .map((part, index) => {
            if (index === 0) return part;
            return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join('');

    return `Admin${camelCase.charAt(0).toUpperCase() + camelCase.slice(1)}_Access`;
}