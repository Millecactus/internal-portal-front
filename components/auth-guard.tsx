'use client';

import { useEffect, useState } from 'react';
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
    const router = useRouter();
    const [hasRedirected, setHasRedirected] = useState(false);
    const [isCheckingPermissions, setIsCheckingPermissions] = useState(false);

    useEffect(() => {
        const checkPermissions = async () => {
            if ((requiredRoles.length > 0 || requiredPermissions.length > 0) && user) {
                console.log('Checking permissions for user:', user);
                console.log('Required roles:', requiredRoles);
                console.log('Required permissions:', requiredPermissions);
                setIsCheckingPermissions(true);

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
                        console.log('Has required permission:', hasRequiredPermission);
                    }

                    const hasAccess = hasRequiredRole && hasRequiredPermission;
                    console.log('Final access result:', hasAccess);

                    if (!hasAccess) {
                        console.log('User does not have required permissions, redirecting to dashboard');
                        setHasRedirected(true);
                        router.push('/dashboard');
                        return;
                    } else {
                        console.log('User has required permissions, allowing access');
                    }
                } catch (error) {
                    console.error('Error checking permissions:', error);
                    setHasRedirected(true);
                    router.push('/dashboard');
                    return;
                } finally {
                    setIsCheckingPermissions(false);
                }
            }
        };

        if (!isLoading && !hasRedirected) {
            if (requireAuth && !isAuthenticated) {
                console.log('User not authenticated, redirecting to login');
                setHasRedirected(true);
                const currentPath = encodeURIComponent(window.location.pathname);
                router.push(`/login?redirectUrl=${currentPath}`);
                return;
            }

            if ((requiredRoles.length > 0 || requiredPermissions.length > 0) && user) {
                checkPermissions();
            }
        }
    }, [isAuthenticated, isLoading, user, requireAuth, requiredRoles, requiredPermissions, router, hasRedirected]);

    if (isLoading || isCheckingPermissions) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    if (requireAuth && !isAuthenticated) {
        return null; // Ne rien afficher pendant la redirection
    }

    return <>{children}</>;
} 