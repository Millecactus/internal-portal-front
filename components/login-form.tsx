'use client'
import Image from "next/image"
import { Button } from "@/components/ui/button"

export function LoginForm() {
  const handleLoginRedirect = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const redirectUrl = urlParams.get('redirectUrl');
    const azureLoginUrl = redirectUrl
      ? `${process.env.NEXT_PUBLIC_API_URL}/users/login/azure?redirectUrl=${encodeURIComponent(redirectUrl)}`
      : `${process.env.NEXT_PUBLIC_API_URL}/users/login/azure`;
    window.location.href = azureLoginUrl;
  };

  return (
    <div className="mx-auto max-w-sm text-center">
      <Image src="/01.png" layout="responsive" width={500} height={100} alt="Logo" className="mx-auto mb-[50px]" />
      <Button className="w-full" onClick={handleLoginRedirect}>
        Continue with Microsoft
      </Button>
    </div>
  )
}
