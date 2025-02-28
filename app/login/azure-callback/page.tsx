'use client';

import { useEffect } from 'react';
import { fetchAPI } from '@/lib/api-request-utils';


const AuthCallback = () => {
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');

        if (code) {
            fetch(process.env.NEXT_PUBLIC_API_URL + '/users/login/azure/exchange', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code, state }),
                credentials: 'include', // 🔥 Permet d'envoyer et de recevoir les cookies HTTP-Only
            })
                .then((response) => {
                    if (!response.ok) {
                        console.error('Authentication failed');
                        window.location.href = `/register`;
                    }
                    else {

                        (async () => {
                            try {
                                const data = await response.json();
                                const accessToken = data.accessToken;
                                const refreshToken = data.refreshToken;

                                // Stockage dans sessionStorage
                                sessionStorage.setItem('accessToken', accessToken);
                                sessionStorage.setItem('refreshToken', refreshToken);

                                // Stockage dans les cookies
                                document.cookie = `accessToken=${accessToken}; path=/;`;
                                document.cookie = `refreshToken=${refreshToken}; path=/;`;

                                const profileResponse = await fetchAPI('/users/profile');

                                if (!profileResponse.ok) {
                                    throw new Error('Failed to fetch user profile');
                                }

                                const userData = await profileResponse.json();
                                const { firstname, lastname, email } = userData;
                                sessionStorage.setItem('user', JSON.stringify({ firstname, lastname, email }));

                                window.history.replaceState({}, document.title, window.location.pathname);
                                window.location.href = '/dashboard';
                            } catch (error) {
                                console.error('Failed to process authentication', error);
                                window.location.href = `/register`;
                            }
                        })();
                    }

                })
                .catch((error) => {
                    console.error('Authentication failed', error);
                    window.location.href = `/register`;

                });
        }
    }, []);

    return <div>Authentification en cours...</div>;
};

export default AuthCallback;