'use client';

import { useState, useEffect } from 'react';
import { getAccessToken, getRefreshToken, fetchAPI } from '@/lib/api-request-utils';
import { hasRole, hasPermission, ROLES, PERMISSIONS } from '@/lib/roles-utils';

export function DebugTokens() {
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [refreshToken, setRefreshToken] = useState<string | null>(null);
    const [userData, setUserData] = useState<any | null>(null);
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isDevelopment, setIsDevelopment] = useState(false);

    useEffect(() => {
        // Vérifier si on est en mode développement
        setIsDevelopment(process.env.NODE_ENV === 'development');
    }, []);

    const refreshUserData = async () => {
        setIsRefreshing(true);
        try {
            const response = await fetchAPI('/users/profile');
            if (response.ok) {
                const newUserData = await response.json();
                sessionStorage.setItem('user', JSON.stringify(newUserData));
                setUserData(newUserData);

                // Vérifier les permissions admin
                const adminRole = await hasRole(newUserData, ROLES.ADMIN);
                const adminPermission = await hasPermission(newUserData, PERMISSIONS.ADMIN_ACCESS);
                setIsAdmin(adminRole && adminPermission);
            }
        } catch (error) {
            console.error('Error refreshing user data:', error);
        } finally {
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        const checkTokens = async () => {
            const access = getAccessToken();
            const refresh = getRefreshToken();
            const user = sessionStorage.getItem('user');

            setAccessToken(access);
            setRefreshToken(refresh);

            if (user) {
                try {
                    const parsedUser = JSON.parse(user);
                    setUserData(parsedUser);

                    // Vérifier les permissions admin
                    const adminRole = await hasRole(parsedUser, ROLES.ADMIN);
                    const adminPermission = await hasPermission(parsedUser, PERMISSIONS.ADMIN_ACCESS);
                    setIsAdmin(adminRole && adminPermission);
                } catch (error) {
                    console.error('Error parsing user data:', error);
                    setUserData(null);
                    setIsAdmin(null);
                }
            } else {
                setUserData(null);
                setIsAdmin(null);
            }
        };

        checkTokens();
        const interval = setInterval(checkTokens, 1000);

        // Écouter les mises à jour du profil utilisateur
        const handleUserProfileUpdate = (event: CustomEvent) => {
            const updatedUser = event.detail;
            console.log('DebugTokens reçoit l\'événement userProfileUpdated:', updatedUser);
            setUserData(updatedUser);

            // Mettre à jour sessionStorage aussi
            sessionStorage.setItem('user', JSON.stringify(updatedUser));

            // Vérifier les permissions admin avec les nouvelles données
            if (updatedUser) {
                console.log('DebugTokens - Données utilisateur reçues pour recalcul admin:', updatedUser);
                console.log('DebugTokens - Roles présents:', updatedUser.roles);
                console.log('DebugTokens - Permissions présentes:', updatedUser.permissions);

                hasRole(updatedUser, ROLES.ADMIN).then(adminRole => {
                    hasPermission(updatedUser, PERMISSIONS.ADMIN_ACCESS).then(adminPermission => {
                        console.log('DebugTokens - Permissions admin recalculées:', adminRole && adminPermission);
                        setIsAdmin(adminRole && adminPermission);
                    });
                });
            }
        };

        window.addEventListener('userProfileUpdated', handleUserProfileUpdate as EventListener);

        return () => {
            clearInterval(interval);
            window.removeEventListener('userProfileUpdated', handleUserProfileUpdate as EventListener);
        };
    }, []);

    // Ne pas afficher le composant si on n'est pas en développement
    if (!isDevelopment) {
        return null;
    }

    return (
        <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs max-w-sm z-50">
            <h3 className="font-bold mb-2">Debug Tokens</h3>
            <div className="space-y-1">
                <div>
                    <strong>Access Token:</strong> {accessToken ? '✅ Présent' : '❌ Absent'}
                </div>
                <div>
                    <strong>Refresh Token:</strong> {refreshToken ? '✅ Présent' : '❌ Absent'}
                </div>
                <div>
                    <strong>User Data:</strong> {userData ? '✅ Présent' : '❌ Absent'}
                </div>
                <div>
                    <strong>Admin Status:</strong> {isAdmin === null ? '⏳ Vérification...' : isAdmin ? '✅ Admin' : '❌ Non Admin'}
                </div>
                <div className="mt-2">
                    <button
                        onClick={refreshUserData}
                        disabled={isRefreshing}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-2 py-1 rounded text-xs"
                    >
                        {isRefreshing ? 'Récupération...' : 'Récupérer données utilisateur'}
                    </button>
                </div>
                {userData && (
                    <div className="mt-2">
                        <strong>User Info:</strong>
                        <div className="text-xs mt-1">
                            <div>Name: {userData.firstname || 'Non défini'} {userData.lastname || 'Non défini'}</div>
                            <div>Email: {userData.email || 'Non défini'}</div>
                            <div>Roles: {userData.roles?.join(', ') || 'Aucun'}</div>
                            <div>Permissions: {userData.permissions?.join(', ') || 'Aucune'}</div>
                            <div className="mt-1 text-yellow-300">
                                <strong>Structure complète:</strong>
                                <pre className="text-xs overflow-auto max-h-20">
                                    {JSON.stringify(userData, null, 2)}
                                </pre>
                            </div>
                        </div>
                    </div>
                )}
                {accessToken && (
                    <div className="mt-2">
                        <strong>Token Preview:</strong> {accessToken.substring(0, 20)}...
                    </div>
                )}
            </div>
        </div>
    );
}

