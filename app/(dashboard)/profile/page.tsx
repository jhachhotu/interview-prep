import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import ProfileView from "@/components/ProfileView"

export default async function ProfilePage() {
  const session = await getSession()
  
  if (!session) {
    redirect("/login")
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      interviewsAsInterviewer: true,
      interviewsAsCandidate: true,
    },
  })

  const stats = {
    totalInterviews: session.user.role === "INTERVIEWER" 
      ? user?.interviewsAsInterviewer.length || 0
      : user?.interviewsAsCandidate.length || 0,
    completedInterviews: session.user.role === "INTERVIEWER"
      ? user?.interviewsAsInterviewer.filter(i => i.status === "COMPLETED").length || 0
      : user?.interviewsAsCandidate.filter(i => i.status === "COMPLETED").length || 0,
    scheduledInterviews: session.user.role === "INTERVIEWER"
      ? user?.interviewsAsInterviewer.filter(i => i.status === "SCHEDULED").length || 0
      : user?.interviewsAsCandidate.filter(i => i.status === "SCHEDULED").length || 0,
  }

  return <ProfileView user={session.user} stats={stats} />
}
