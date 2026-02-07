import { useEffect, useState } from "react"

export function useCodeEditor(socket: any, roomId: string) {
  const [code, setCode] = useState("// Start coding here...")
  const [language, setLanguage] = useState("javascript")
  const [output, setOutput] = useState("")
  const [input, setInput] = useState("")
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!socket) return

    socket.on("code-change", (newCode: string, newLanguage: string) => {
      setCode(newCode)
      setLanguage(newLanguage)
    })

    return () => {
      socket.off("code-change")
    }
  }, [socket])

  const handleCodeChange = (newCode: string) => {
    setCode(newCode)
    socket?.emit("code-change", roomId, newCode, language)
  }

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
    socket?.emit("code-change", roomId, code, newLanguage)
  }

  const runCode = async () => {
    setIsRunning(true)
    setOutput("Running code...")
    
    try {
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, input }),
      })
      const data = await res.json()
      setOutput(data.output || data.error || "No output")
    } catch (err) {
      setOutput("Error executing code")
    }
    
    setIsRunning(false)
  }

  return {
    code,
    language,
    output,
    input,
    isRunning,
    handleCodeChange,
    handleLanguageChange,
    setInput,
    runCode,
  }
}
