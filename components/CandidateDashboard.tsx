"use client"

import { useEffect, useState } from "react"
import Sidebar from "@/components/Sidebar"
import AuthProvider from "@/components/AuthProvider"

export default function CandidateDashboard({ user }: { user: any }) {
  const [interviews, setInterviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInterviews()
  }, [])

  const fetchInterviews = async () => {
    const res = await fetch("/api/interviews")
    if (res.ok) {
      const data = await res.json()
      setInterviews(data)
    }
    setLoading(false)
  }

  return (
    <AuthProvider>
      <div className="flex">
        <Sidebar />
        <div className="ml-64 flex-1">
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">My Interviews</h2>
              <p className="text-sm text-gray-600 mt-1">
                Total: {interviews.length} | Completed: {interviews.filter(i => i.status === "COMPLETED").length} | Scheduled: {interviews.filter(i => i.status === "SCHEDULED").length}
              </p>
            </div>

            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : interviews.length === 0 ? (
              <div className="bg-white p-6 rounded-lg shadow">
                <p className="text-gray-500">No upcoming interviews. You'll receive an invite link from your interviewer.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {interviews.map((interview) => (
                  <div key={interview.id} className="bg-white p-6 rounded-lg shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold">{interview.title}</h3>
                        <p className="text-gray-600 mt-2">{interview.description}</p>
                        <div className="mt-4 space-y-2">
                          <p className="text-sm text-gray-500">
                            Status: <span className="font-semibold text-blue-600">{interview.status}</span>
                          </p>
                          {interview.scheduledAt && (
                            <p className="text-sm text-gray-500">
                              Scheduled: {new Date(interview.scheduledAt).toLocaleString()}
                            </p>
                          )}
                          <p className="text-sm text-gray-500">
                            Interviewer: {interview.interviewer.name} ({interview.interviewer.email})
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => window.location.href = `/interview/${interview.inviteToken}`}
                        className="ml-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        🚀 Join Interview
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AuthProvider>
  )
}
