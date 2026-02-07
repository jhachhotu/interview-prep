import { NextResponse } from "next/server"
import { executeCode } from "@/lib/docker/executor"

export async function POST(req: Request) {
  try {
    const { code, language, input } = await req.json()

    if (!code || !language) {
      return NextResponse.json({ error: "Code and language are required" }, { status: 400 })
    }

    // Execute code in Docker container
    const result = await executeCode(code, language, input)

    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Execution failed" }, { status: 500 })
  }
}
