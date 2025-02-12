'use client'
import Image from "next/image"
import { Button } from "@/components/ui/button"

export function LoginForm() {
  const handleLoginRedirect = () => {
    window.location.href = process.env.NEXT_PUBLIC_API_URL+"/users/login/azure";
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
