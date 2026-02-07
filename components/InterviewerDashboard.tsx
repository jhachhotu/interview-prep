"use client"

import { useState, useEffect } from "react"
import Sidebar from "@/components/Sidebar"
import AuthProvider from "@/components/AuthProvider"

export default function InterviewerDashboard({ user }: { user: any }) {
  const [showCreateModal, setShowCreateModal] = useState(false)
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

  const copyInviteLink = (link: string) => {
    navigator.clipboard.writeText(link)
    alert("Invite link copied!")
  }

  const deleteInterview = async (id: string) => {
    if (!confirm("Are you sure you want to delete this interview?")) return
    
    const res = await fetch(`/api/interviews/${id}`, { method: "DELETE" })
    if (res.ok) {
      fetchInterviews()
    } else {
      alert("Failed to delete interview")
    }
  }

  return (
    <AuthProvider>
      <div className="flex">
        <Sidebar />
        <div className="lg:ml-64 flex-1">
          <div className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl md:text-2xl font-bold">My Interviews</h2>
                <p className="text-xs md:text-sm text-gray-600 mt-1">
                  Total: {interviews.length} | Completed: {interviews.filter(i => i.status === "COMPLETED").length} | Scheduled: {interviews.filter(i => i.status === "SCHEDULED").length}
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                + Create Interview
              </button>
            </div>

            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : interviews.length === 0 ? (
              <div className="bg-white p-6 rounded-lg shadow">
                <p className="text-gray-500">No interviews yet. Create your first interview to practice with friends!</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {interviews.map((interview) => (
                  <div key={interview.id} className="bg-white p-4 md:p-6 rounded-lg shadow">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg md:text-xl font-semibold">{interview.title}</h3>
                        <p className="text-sm md:text-base text-gray-600 mt-2">{interview.description}</p>
                        <div className="mt-4 space-y-2 text-sm">
                          <p className="text-gray-500">
                            Status: <span className="font-semibold text-blue-600">{interview.status}</span>
                          </p>
                          {interview.scheduledAt && (
                            <p className="text-gray-500">
                              Scheduled: {new Date(interview.scheduledAt).toLocaleString()}
                            </p>
                          )}
                          {interview.candidate && (
                            <p className="text-gray-500">
                              Participant: {interview.candidate.name} ({interview.candidate.email})
                            </p>
                          )}
                          {interview.interviewerId !== user.id && (
                            <p className="text-gray-500">
                              Created by: {interview.interviewer.name}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex md:flex-col gap-2 w-full md:w-auto">
                        {interview.interviewerId === user.id && (
                          <button
                            onClick={() => copyInviteLink(interview.inviteLink)}
                            className="flex-1 md:flex-none px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                          >
                            📋 Copy Link
                          </button>
                        )}
                        <button
                          onClick={() => window.location.href = `/interview/${interview.inviteToken}`}
                          className="flex-1 md:flex-none px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                        >
                          🚀 Join
                        </button>
                        {interview.interviewerId === user.id && (
                          <button
                            onClick={() => deleteInterview(interview.id)}
                            className="flex-1 md:flex-none px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {showCreateModal && (
            <CreateInterviewModal 
              onClose={() => setShowCreateModal(false)} 
              onSuccess={fetchInterviews}
            />
          )}
        </div>
      </div>
    </AuthProvider>
  )
}

function CreateInterviewModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    scheduledAt: "",
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const res = await fetch("/api/interviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })

    if (res.ok) {
      onSuccess()
      onClose()
    } else {
      alert("Failed to create interview")
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg max-w-md w-full">
        <h3 className="text-2xl font-bold mb-4">Create Interview</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Interview Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-2 border rounded"
            required
          />
          <textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded"
            rows={3}
          />
          <input
            type="datetime-local"
            value={formData.scheduledAt}
            onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
            className="w-full px-4 py-2 border rounded"
          />
          <div className="flex gap-2">
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create"}
            </button>
            <button 
              type="button" 
              onClick={onClose} 
              disabled={loading}
              className="flex-1 bg-gray-300 py-2 rounded hover:bg-gray-400 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
