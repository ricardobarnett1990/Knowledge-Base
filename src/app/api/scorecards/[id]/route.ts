import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scorecard = await db.scorecard.findUnique({
      where: { id: params.id },
      include: {
        questions: {
          include: { options: true },
          orderBy: { order: "asc" },
        },
        ranges: true,
        _count: { select: { responses: true } },
      },
    });

    if (!scorecard) {
      return NextResponse.json({ error: "Scorecard not found" }, { status: 404 });
    }

    return NextResponse.json(scorecard);
  } catch (error) {
    console.error("Error fetching scorecard:", error);
    return NextResponse.json({ error: "Failed to fetch scorecard" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { title, description, status, theme, leadCapture, questions, ranges } = body;

    // Delete existing questions and ranges (cascade handles options)
    await db.question.deleteMany({ where: { scorecardId: params.id } });
    await db.resultRange.deleteMany({ where: { scorecardId: params.id } });

    const scorecard = await db.scorecard.update({
      where: { id: params.id },
      data: {
        title,
        description,
        status,
        theme,
        leadCapture,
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

    return NextResponse.json(scorecard);
  } catch (error) {
    console.error("Error updating scorecard:", error);
    return NextResponse.json({ error: "Failed to update scorecard" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.scorecard.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting scorecard:", error);
    return NextResponse.json({ error: "Failed to delete scorecard" }, { status: 500 });
  }
}