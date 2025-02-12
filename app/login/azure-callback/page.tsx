'use client';

import { useEffect } from 'react';

const AuthCallback = () => {
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');

        if (code) {
            fetch(process.env.NEXT_PUBLIC_API_URL+'/users/login/azure/exchange', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code, state }),
                credentials: 'include', // 🔥 Permet d'envoyer et de recevoir les cookies HTTP-Only
            })
                .then((response) => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(() => {
                    // Supprime les paramètres de l'URL
                    window.history.replaceState({}, document.title, window.location.pathname);

                    // Redirige vers le dashboard
                    window.location.href = '/dashboard';
                })
                .catch((error) => {
                    console.error('Authentication failed', error);
                    window.location.href = '/login';
                });
        }
    }, []);

    return <div>Authentification en cours...</div>;
};

export default AuthCallback;