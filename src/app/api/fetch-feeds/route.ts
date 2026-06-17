import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(_request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.name) {
    return NextResponse.json({ feeds: [] });
  }

  const user = await prisma.user.findUnique({
    where: { username: session.user.name },
  });

  if (!user) {
    return NextResponse.json({ feeds: [] });
  }

  const feeds = await prisma.userFeed.findMany({
    where: { userId: user.id },
  });

  return NextResponse.json({ feeds });
}