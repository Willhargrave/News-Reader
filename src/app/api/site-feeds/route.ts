import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import feedsData from "@/data/feeds.json";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function GET(_request: Request) {
  try {
    const feeds = await prisma.feed.findMany();
    return NextResponse.json({ feeds });
  } catch (error) {
    console.error("Error querying the database:", error);
    return NextResponse.json({ feeds: feedsData });
  }
}
