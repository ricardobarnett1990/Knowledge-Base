import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const scorecards = await db.scorecard.findMany({
      include: {
        questions: {
          include: { options: true },
          orderBy: { order: "asc" },
        },
        ranges: true,
        _count: { select: { responses: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(scorecards);
  } catch (error) {
    console.error("Error fetching scorecards:", error);
    return NextResponse.json({ error: "Failed to fetch scorecards" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, status, slug, theme, leadCapture, questions, ranges } = body;

    const scorecard = await db.scorecard.create({
      data: {
        title,
        description,
        status: status || "draft",
        slug: slug || title.toLowerCase().replace(/\s+/g, "-"),
        theme: theme || "blue",
        leadCapture: leadCapture ?? true,
        questions: {
          create: questions.map((q: any, i: number) => ({
            text: q.text,
            order: i,
            category: q.category,
            options: {
              create: q.options.map((o: any, j: number) => ({
                text: o.text,
                points: o.points || 0,
                order: j,
              })),
            },
          })),
        },
        ranges: {
          create: ranges.map((r: any) => ({
            min: r.min,
            max: r.max,
            title: r.title,
            description: r.description,
            color: r.color || "blue",
          })),
        },
      },
      include: {
        questions: { include: { options: true } },
        ranges: true,
      },
    });

    return NextResponse.json(scorecard, { status: 201 });
  } catch (error) {
    console.error("Error creating scorecard:", error);
    return NextResponse.json({ error: "Failed to create scorecard" }, { status: 500 });
  }
}