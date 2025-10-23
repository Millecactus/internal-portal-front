import { useState, useEffect } from 'react';
import { checkUserAuthentication, getAccessToken, clearTokens } from '@/lib/api-request-utils';

interface UseAuthReturn {
    isAuthenticated: boolean;
    isLoading: boolean;
    user: any | null;
    logout: () => void;
}

export function useAuth(): UseAuthReturn {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [user, setUser] = useState<any | null>(null);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const accessToken = getAccessToken();

                if (!accessToken) {
                    setIsAuthenticated(false);
                    setIsLoading(false);
                    return;
                }

                const authenticated = await checkUserAuthentication(accessToken);
                setIsAuthenticated(authenticated);

                if (authenticated) {
                    // Récupérer les informations utilisateur depuis sessionStorage
                    const userData = sessionStorage.getItem('user');
                    if (userData) {
                        try {
                            setUser(JSON.parse(userData));
                        } catch (error) {
                            console.error('Error parsing user data:', error);
                            setUser(null);
                        }
                    } else {
                        // Si pas de données dans sessionStorage, récupérer depuis l'API
                        try {
                            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`, {
                                headers: {
                                    'Authorization': `Bearer ${accessToken}`,
                                    'Content-Type': 'application/json'
                                }
                            });
                            if (response.ok) {
                                const userProfile = await response.json();
                                setUser(userProfile);
                                // Sauvegarder dans localStorage et sessionStorage
                                const userData = JSON.stringify(userProfile);
                                localStorage.setItem('user', userData);
                                sessionStorage.setItem('user', userData);
                            }
                        } catch (error) {
                            console.error('Error fetching user profile:', error);
                            setUser(null);
                        }
                    }
                } else {
                    // Si l'authentification échoue, nettoyer les tokens
                    clearTokens();
                }
            } catch (error) {
                console.error('Error checking authentication:', error);
                setIsAuthenticated(false);
                clearTokens();
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, []);

    const logout = () => {
        clearTokens();
        setIsAuthenticated(false);
        setUser(null);
        window.location.href = '/login';
    };

    return {
        isAuthenticated,
        isLoading,
        user,
        logout,
    };
} 