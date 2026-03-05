import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ projectId: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const membership = await prisma.membership.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
  });
  if (!membership || !["owner", "admin"].includes(membership.role)) {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const { email, role } = await req.json();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const existing = await prisma.membership.findUnique({
    where: { userId_projectId: { userId: user.id, projectId } },
  });
  if (existing) return NextResponse.json({ error: "Already a member" }, { status: 409 });

  const newMembership = await prisma.membership.create({
    data: { userId: user.id, projectId, role: role || "member" },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(newMembership, { status: 201 });
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const membership = await prisma.membership.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
  });
  if (!membership || !["owner", "admin"].includes(membership.role)) {
    return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
  }

  const { userId } = await req.json();
  if (userId === session.user.id) {
    return NextResponse.json({ error: "Cannot remove yourself" }, { status: 400 });
  }

  await prisma.membership.delete({
    where: { userId_projectId: { userId, projectId } },
  });

  return NextResponse.json({ ok: true });
}
