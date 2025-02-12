'use client'
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function LoginForm() {
  const handleLoginRedirect = () => {
    window.location.href = "http://localhost:4000/user/login/azure";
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
