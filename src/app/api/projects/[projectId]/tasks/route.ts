import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const membership = await prisma.membership.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
  });
  if (!membership) return NextResponse.json({ error: "Not a member" }, { status: 403 });

  const { title, description, priority, dueDate, tags, assigneeId } = await req.json();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });

  const task = await prisma.task.create({
    data: {
      title,
      description: description || "",
      priority: priority || "MEDIUM",
      dueDate: dueDate ? new Date(dueDate) : null,
      tags: Array.isArray(tags) ? tags.join(",") : (tags || ""),
      projectId,
      assigneeId: assigneeId || null,
      status: "BACKLOG",
    },
    include: { assignee: { select: { id: true, name: true, email: true } } },
  });

  await prisma.statusHistory.create({
    data: {
      taskId: task.id,
      fromStatus: "",
      toStatus: "BACKLOG",
      changedById: session.user.id,
    },
  });

  return NextResponse.json(task, { status: 201 });
}
