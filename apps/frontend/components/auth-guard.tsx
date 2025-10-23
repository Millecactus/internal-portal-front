'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { hasRole, hasPermission, hasAnyRole, ROLES, PERMISSIONS, Role } from '@/lib/roles-utils';

interface AuthGuardProps {
    children: React.ReactNode;
    requireAuth?: boolean;
    requiredRoles?: Role[];  // Tableau des rôles requis (au moins un)
    requiredPermissions?: string[];  // Tableau des permissions requises (au moins une)
}

export function AuthGuard({
    children,
    requireAuth = true,
    requiredRoles = [],
    requiredPermissions = []
}: AuthGuardProps) {
    const { isAuthenticated, isLoading, user } = useAuth();
    const [authState, setAuthState] = useState<'loading' | 'checking' | 'granted' | 'denied'>('loading');
    const hasCheckedRef = useRef(false);
    const hasRedirectedRef = useRef(false);

    useEffect(() => {

        // Éviter les vérifications multiples
        if (hasCheckedRef.current || hasRedirectedRef.current) {
            return;
        }

        const performAuthCheck = async () => {
            // Si en cours de chargement, attendre
            if (isLoading) {
                return;
            }

            // Vérifier l'authentification
            if (requireAuth && !isAuthenticated) {
                hasCheckedRef.current = true;
                hasRedirectedRef.current = true;
                setAuthState('denied');
                const currentPath = encodeURIComponent(window.location.pathname);
                window.location.href = `/login?redirectUrl=${currentPath}`;
                return;
            }

            // Si pas de vérifications de permissions nécessaires
            if (requiredRoles.length === 0 && requiredPermissions.length === 0) {
                hasCheckedRef.current = true;
                setAuthState('granted');
                return;
            }

            // Vérifier les permissions si l'utilisateur est authentifié
            if (isAuthenticated && user) {
                setAuthState('checking');

                try {
                    let hasRequiredRole = true;
                    let hasRequiredPermission = true;

                    // Vérifier les rôles requis
                    if (requiredRoles.length > 0) {
                        hasRequiredRole = await hasAnyRole(user, requiredRoles);
                        console.log('Has required role:', hasRequiredRole);
                    }

                    // Vérifier les permissions requises
                    if (requiredPermissions.length > 0) {
                        const permissionChecks = await Promise.all(
                            requiredPermissions.map(permission => hasPermission(user, permission))
                        );
                        hasRequiredPermission = permissionChecks.some(hasPerm => hasPerm);
                    }

                    const finalAccess = hasRequiredRole && hasRequiredPermission;

                    if (finalAccess) {
                        setAuthState('granted');
                    } else {
                        console.log('User does not have required permissions, redirecting to dashboard');
                        hasRedirectedRef.current = true;
                        setAuthState('denied');
                        window.location.href = '/dashboard';
                    }
                } catch (error) {
                    console.error('Error checking permissions:', error);
                    hasRedirectedRef.current = true;
                    setAuthState('denied');
                    window.location.href = '/dashboard';
                } finally {
                    hasCheckedRef.current = true;
                }
            }
        };

        performAuthCheck();
    }, [isAuthenticated, isLoading, user, requireAuth, requiredRoles, requiredPermissions]);

    // Afficher le loader pendant le chargement ou la vérification des permissions
    if (isLoading || authState === 'loading' || authState === 'checking') {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    // Ne rien afficher si l'accès est refusé
    if (authState === 'denied') {
        return null;
    }

    // Afficher les enfants si l'accès est accordé
    if (authState === 'granted') {
        return <>{children}</>;
    }

    // Par défaut, ne rien afficher
    return null;
} 