"use client"

import { useState } from "react"
import AuthProvider from "./AuthProvider"
import { useWebRTC } from "@/lib/useWebRTC"
import { useCodeEditor } from "@/lib/useCodeEditor"
import dynamic from "next/dynamic"

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false })

export default function InterviewRoom({ interview, user }: { interview: any; user: any }) {
  const [status, setStatus] = useState(interview.status)
  const isInterviewer = user.role === "INTERVIEWER"
  
  const {
    localVideoRef,
    remoteVideoRef,
    isMuted,
    isVideoOff,
    isScreenSharing,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    socket,
  } = useWebRTC(interview.id, user.id)

  const {
    code,
    language,
    output,
    input,
    isRunning,
    handleCodeChange,
    handleLanguageChange,
    setInput,
    runCode,
  } = useCodeEditor(socket, interview.id)

  return (
    <AuthProvider>
      <div className="h-screen flex flex-col bg-gray-900">
        {/* Header */}
        <div className="bg-gray-800 text-white p-3 md:p-4 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
          <div>
            <h1 className="text-lg md:text-xl font-bold truncate">{interview.title}</h1>
            <p className="text-xs md:text-sm text-gray-400 truncate">
              {isInterviewer ? `Candidate: ${interview.candidate?.name || "Waiting..."}` : `Interviewer: ${interview.interviewer.name}`}
            </p>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <span className="px-2 md:px-3 py-1 bg-blue-600 rounded text-xs md:text-sm">{status}</span>
            <button
              onClick={() => window.location.href = "/dashboard"}
              className="px-3 md:px-4 py-1 md:py-2 bg-red-600 rounded hover:bg-red-700 text-sm"
            >
              Leave
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Video Section */}
          <div className="lg:w-1/3 bg-gray-800 p-2 md:p-4">
            <div className="space-y-2 md:space-y-4">
              <div className="bg-gray-700 rounded-lg overflow-hidden">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full aspect-video bg-gray-900"
                />
              </div>
              <div className="bg-gray-700 rounded-lg overflow-hidden">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full aspect-video bg-gray-900"
                />
              </div>
              <div className="flex gap-1 md:gap-2">
                <button 
                  onClick={toggleMute}
                  className={`flex-1 px-2 md:px-4 py-2 rounded text-sm ${isMuted ? "bg-red-600" : "bg-gray-600"} hover:opacity-80`}
                >
                  {isMuted ? "🔇" : "🎤"}
                </button>
                <button 
                  onClick={toggleVideo}
                  className={`flex-1 px-2 md:px-4 py-2 rounded text-sm ${isVideoOff ? "bg-red-600" : "bg-gray-600"} hover:opacity-80`}
                >
                  {isVideoOff ? "📹" : "📹"}
                </button>
                <button 
                  onClick={toggleScreenShare}
                  className={`flex-1 px-2 md:px-4 py-2 rounded text-sm ${isScreenSharing ? "bg-blue-600" : "bg-gray-600"} hover:opacity-80`}
                >
                  🖥️
                </button>
              </div>
            </div>
          </div>

          {/* Code Editor Section */}
          <div className="flex-1 bg-gray-900 p-2 md:p-4 flex flex-col min-h-[400px] lg:min-h-0">
            <div className="flex flex-col sm:flex-row gap-2 mb-2">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="px-3 md:px-4 py-2 bg-gray-700 text-white rounded text-sm"
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
              </select>
              <button
                onClick={runCode}
                disabled={isRunning}
                className="px-4 md:px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 text-sm"
              >
                {isRunning ? "Running..." : "▶️ Run"}
              </button>
            </div>
            <div className="flex-1 rounded-lg overflow-hidden min-h-[300px]">
              <MonacoEditor
                height="100%"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(value) => handleCodeChange(value || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 12,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>
          </div>

          {/* Output Section */}
          <div className="lg:w-1/4 bg-gray-800 p-2 md:p-4">
            <div className="h-full bg-gray-700 rounded-lg p-3 md:p-4 flex flex-col min-h-[200px] lg:min-h-0">
              <h3 className="text-white font-bold mb-2 text-sm md:text-base">Input (Optional)</h3>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter input..."
                className="w-full p-2 bg-gray-600 text-white rounded text-xs md:text-sm mb-3 md:mb-4 resize-none"
                rows={2}
              />
              <h3 className="text-white font-bold mb-2 text-sm md:text-base">Output</h3>
              <div className="flex-1 overflow-auto">
                <pre className="text-gray-300 text-xs md:text-sm font-mono whitespace-pre-wrap break-words">
                  {output || "Run code to see output..."}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthProvider>
  )
}
