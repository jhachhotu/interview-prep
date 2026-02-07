"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import AuthProvider from "@/components/AuthProvider"
import { signIn, useSession } from "next-auth/react"

function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()
  const { data: session, status } = useSession()
  const [isRedirecting, setIsRedirecting] = useState(false)

  useEffect(() => {
    if (status === "authenticated" && session?.user && !isRedirecting) {
      setIsRedirecting(true)
      window.location.replace("/dashboard")
    }
  }, [status, session, isRedirecting])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError("Invalid credentials")
    } else {
      router.push("/dashboard")
    }
  }

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (isRedirecting || status === "authenticated") {
    return <div className="min-h-screen flex items-center justify-center">Redirecting to dashboard...</div>
  }

  return (
    <AuthProvider>
      <LoginForm />
    </AuthProvider>
  )
}
