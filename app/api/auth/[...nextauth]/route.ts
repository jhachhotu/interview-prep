import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { z } from "zod"
import type { JWT } from "next-auth/jwt"

export const authOptions = {
  session: { strategy: "jwt" },
  pages: { 
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse(credentials)
        if (!parsed.success) return null

        const { email, password } = parsed.data
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user || !user.password) return null

        const valid = await bcrypt.compare(password, user.password)
        if (!valid) return null

        return { id: user.id, email: user.email, name: user.name, role: user.role }
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log("SignIn callback:", { provider: account?.provider, email: user.email })
      if (account?.provider === "google") {
        try {
          const existingUser = await prisma.user.findUnique({ where: { email: user.email! } })
          if (!existingUser) {
            console.log("Creating new Google user:", user.email)
            await prisma.user.create({
              data: {
                email: user.email!,
                name: user.name || profile?.name,
                image: user.image,
                role: "CANDIDATE",
              },
            })
          } else {
            console.log("Google user exists:", user.email)
          }
        } catch (error) {
          console.error("SignIn error:", error)
          return false
        }
      }
      return true
    },
    async jwt({ token, user, account, trigger }) {
      console.log("JWT callback:", { email: token.email, hasUser: !!user, provider: account?.provider })
      if (user || account?.provider === "google") {
        const dbUser = await prisma.user.findUnique({ 
          where: { email: token.email! } 
        })
        if (dbUser) {
          console.log("Found user in DB:", dbUser.email, dbUser.role)
          token.role = dbUser.role
          token.id = dbUser.id
        } else {
          console.log("User not found in DB:", token.email)
        }
      }
      return token
    },
    async session({ session, token }) {
      console.log("Session callback:", { email: session.user?.email, role: token.role })
      if (session.user) {
        session.user.role = token.role as string
        session.user.id = token.id as string
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      console.log("Redirect callback:", { url, baseUrl })
      // After OAuth callback, always go to dashboard
      if (url.includes("/login") || url.includes("/api/auth")) {
        return `${baseUrl}/dashboard`
      }
      if (url.startsWith("/")) return `${baseUrl}${url}`
      if (new URL(url).origin === baseUrl) return url
      return `${baseUrl}/dashboard`
    },
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST, authOptions }
