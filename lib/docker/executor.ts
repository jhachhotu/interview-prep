import { exec } from "child_process"
import { promisify } from "util"
import { writeFile, unlink, mkdir } from "fs/promises"
import { join } from "path"
import { randomBytes } from "crypto"

const execAsync = promisify(exec)

const TIMEOUT = 10000 // 10 seconds
const MEMORY_LIMIT = "128m"
const CPU_LIMIT = "0.5"

const LANGUAGE_CONFIG: Record<string, {
  image: string;
  ext: string;
  cmd: (file: string) => string;
  filename?: string;
}> = {
  javascript: {
    image: "node:18-alpine",
    ext: "js",
    cmd: (file: string) => `node ${file}`,
  },
  python: {
    image: "python:3.11-alpine",
    ext: "py",
    cmd: (file: string) => `python ${file}`,
  },
  java: {
    image: "eclipse-temurin:17-alpine",
    ext: "java",
    cmd: (file: string) => `javac ${file} && java Main`,
    filename: "Main.java",
  },
  cpp: {
    image: "gcc:latest",
    ext: "cpp",
    cmd: (file: string) => `g++ ${file} -o /tmp/a.out && /tmp/a.out`,
  },
  c: {
    image: "gcc:latest",
    ext: "c",
    cmd: (file: string) => `gcc ${file} -o /tmp/a.out && /tmp/a.out`,
  },
}

export async function executeCode(code: string, language: string, input?: string) {
  const config = LANGUAGE_CONFIG[language as keyof typeof LANGUAGE_CONFIG]
  
  if (!config) {
    return { error: "Unsupported language" }
  }

  const sessionId = randomBytes(16).toString("hex")
  const tempDir = join(process.cwd(), "temp", sessionId)
  const filename = config.filename || `code.${config.ext}`
  const filepath = join(tempDir, filename)

  try {
    // Create temp directory
    await mkdir(tempDir, { recursive: true })

    // Write code to file
    await writeFile(filepath, code)

    // Build Docker command with security constraints
    const dockerCmd = [
      "docker run",
      "--rm",
      `--memory=${MEMORY_LIMIT}`,
      `--cpus=${CPU_LIMIT}`,
      "--network=none", // No network access
      "--read-only", // Read-only filesystem
      "--tmpfs /tmp:rw,noexec,nosuid,size=10m", // Temp directory
      `-v "${tempDir}:/code:ro"`, // Mount code as read-only
      "-w /code",
      config.image,
      "sh -c",
      `"timeout ${TIMEOUT / 1000}s ${config.cmd(filename)}"`,
    ].join(" ")

    // Execute with timeout
    const { stdout, stderr } = await execAsync(dockerCmd, {
      timeout: TIMEOUT + 1000,
      maxBuffer: 1024 * 1024, // 1MB max output
    })

    return {
      output: stdout || stderr || "Code executed successfully",
      executionTime: "< 10s",
    }
  } catch (error: any) {
    if (error.killed) {
      return { error: "Execution timeout (10s limit exceeded)" }
    }
    return { error: error.stderr || error.message || "Execution failed" }
  } finally {
    // Cleanup
    try {
      await unlink(filepath)
      await execAsync(`rmdir "${tempDir}"`)
    } catch {}
  }
}
