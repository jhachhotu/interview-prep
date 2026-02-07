import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import InterviewerDashboard from "@/components/InterviewerDashboard"

export default async function DashboardPage() {
  const session = await getSession()
  
  if (!session) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <InterviewerDashboard user={session.user} />
    </div>
  )
}
