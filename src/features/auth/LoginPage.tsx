import React, { useState } from 'react';
import { useAuth } from '../../application/hooks/useAuth';
import { Button, ErrorState, Spinner } from '../../shared';

export const LoginPage = () => {
    const { login } = useAuth();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        try {
            setLoading(true);
            setError(null);
            await login();
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Nepodařilo se přihlásit');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-ios-gray-6 flex flex-col items-center justify-center p-4 safe-area-top safe-area-bottom">
            <div className="w-full max-w-sm">
                {/* Logo / Header */}
                <div className="text-center mb-10">
                    <div className="w-20 h-20 bg-ios-blue rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-ios-lg">
                        <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    </div>
                    <h1 className="text-ios-largeTitle font-bold text-gray-900 mb-2">MST App</h1>
                    <p className="text-ios-body text-ios-gray">Marty Solar Tracker</p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-ios-xl shadow-sm p-6 space-y-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-ios-title2 font-semibold text-gray-900">Vítejte zpět</h2>
                        <p className="text-ios-subhead text-ios-gray">Pro pokračování se prosím přihlaste</p>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-ios text-red-600 text-ios-footnote">
                            {error}
                        </div>
                    )}

                    <Button
                        onClick={handleLogin}
                        disabled={loading}
                        loading={loading}
                        fullWidth
                        size="lg"
                        variant="secondary"
                        className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 relative"
                    >
                        <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                fill="#FBBC05"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="#EA4335"
                            />
                        </svg>
                        Přihlásit se přes Google
                    </Button>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-ios-caption2 text-ios-gray-3">
                        © 2024 MST App. Všechna práva vyhrazena.
                    </p>
                </div>
            </div>
        </div>
    );
};
