'use client'
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useTheme } from "@/components/theme-provider"
import { useState, useEffect } from "react"

export function LoginForm() {
  const { theme } = useTheme()
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    // Détecter le thème réel qui s'affiche
    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      setResolvedTheme(mediaQuery.matches ? 'dark' : 'light')

      const handleChange = (e: MediaQueryListEvent) => {
        setResolvedTheme(e.matches ? 'dark' : 'light')
      }

      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    } else {
      setResolvedTheme(theme as 'light' | 'dark')
    }
  }, [theme, mounted])

  const handleLoginRedirect = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const redirectUrl = urlParams.get('redirectUrl');
    const azureLoginUrl = redirectUrl
      ? `${process.env.NEXT_PUBLIC_API_URL}/users/login/azure?redirectUrl=${encodeURIComponent(redirectUrl)}`
      : `${process.env.NEXT_PUBLIC_API_URL}/users/login/azure`;
    window.location.href = azureLoginUrl;
  };

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background">
      <Image
        src={mounted && resolvedTheme === 'dark' ? "/02.png" : "/01.png"}
        alt="Logo Programisto"
        width={240}
        height={80}
        className="mb-8"
      />
      <Card className="flex w-full max-w-3xl h-[338px] p-0 shadow-lg">
        <div className="flex-1 flex flex-col justify-center p-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Espace collaborateur</h2>
            <p className="text-muted-foreground text-justify">Connectez-vous à votre espace personnel en utilisant votre compte Microsoft</p>
            <Button
              onClick={handleLoginRedirect}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zM24 11.4H12.6V0H24v11.4z" />
              </svg>
              Continuer avec Microsoft
            </Button>
          </div>
        </div>
        <div className="hidden md:flex flex-1 items-center justify-center bg-muted rounded-r-lg">
          <div className="w-40 h-40 bg-card rounded-full overflow-hidden flex items-center justify-center transition-transform duration-500 ease-in-out hover:scale-x-[-1]">
            <Image
              src="/54.png"
              alt="Illustration"
              width={160}
              height={160}
              className="w-full h-full object-cover ml-[-45px] mt-[48px]"
            />
          </div>
        </div>
      </Card>
    </div>
  )
}
