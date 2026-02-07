"use client"

import Sidebar from "./Sidebar"
import AuthProvider from "./AuthProvider"

export default function ProfileView({ user, stats }: { user: any; stats: any }) {
  return (
    <AuthProvider>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="ml-64 flex-1 p-6">
          <h2 className="text-2xl font-bold mb-6">Profile</h2>

          <div className="grid gap-6">
            {/* User Info Card */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold mb-4">User Information</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-500">Name</label>
                  <p className="text-lg font-medium">{user.name}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Email</label>
                  <p className="text-lg font-medium">{user.email}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Role</label>
                  <p className="text-lg font-medium">
                    {user.role === "INTERVIEWER" ? "👨💼 Interviewer" : "👤 Candidate"}
                  </p>
                </div>
              </div>
            </div>

            {/* Statistics Card */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold mb-4">Interview Statistics</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-3xl font-bold text-blue-600">{stats.totalInterviews}</p>
                  <p className="text-sm text-gray-600 mt-1">Total Interviews</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-3xl font-bold text-green-600">{stats.completedInterviews}</p>
                  <p className="text-sm text-gray-600 mt-1">Completed</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <p className="text-3xl font-bold text-yellow-600">{stats.scheduledInterviews}</p>
                  <p className="text-sm text-gray-600 mt-1">Scheduled</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthProvider>
  )
}
