import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import InterviewRoom from "@/components/InterviewRoom"

export default async function InterviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const session = await getSession()
  
  if (!session) {
    redirect("/login")
  }

  const interview = await prisma.interview.findUnique({
    where: { inviteToken: token },
    include: {
      interviewer: { select: { id: true, name: true, email: true } },
      candidate: { select: { id: true, name: true, email: true } },
      questions: true,
    },
  })

  if (!interview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Interview Not Found</h1>
          <p className="mt-2 text-gray-600">This interview link is invalid or has been deleted.</p>
          <a href="/dashboard" className="mt-4 inline-block px-6 py-2 bg-blue-600 text-white rounded">
            Go to Dashboard
          </a>
        </div>
      </div>
    )
  }

  // Auto-assign candidate if not assigned
  if (!interview.candidateId && session.user?.role === "CANDIDATE") {
    await prisma.interview.update({
      where: { id: interview.id },
      data: { candidateId: session.user.id },
    })
  }

  return <InterviewRoom interview={interview} user={session.user} />
}
