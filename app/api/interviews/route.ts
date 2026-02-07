import { NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { randomBytes } from "crypto"

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { title, description, scheduledAt } = await req.json()

  const inviteToken = randomBytes(32).toString("hex")
  const inviteLink = `${process.env.NEXTAUTH_URL}/interview/${inviteToken}`

  const interview = await prisma.interview.create({
    data: {
      title,
      description,
      interviewerId: session.user.id!,
      inviteToken,
      inviteLink,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    },
  })

  return NextResponse.json(interview)
}

export async function GET(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const interviews = await prisma.interview.findMany({
    where: {
      OR: [
        { interviewerId: session.user.id! },
        { candidateId: session.user.id! },
      ],
    },
    include: {
      interviewer: { select: { name: true, email: true } },
      candidate: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(interviews)
}
