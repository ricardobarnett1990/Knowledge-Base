import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      scorecardId,
      email,
      firstName,
      lastName,
      company,
      phone,
      answers,
      totalScore,
      maxScore,
      percentage,
      tier,
      categoryScores,
    } = body;

    const response = await db.response.create({
      data: {
        scorecardId,
        email,
        firstName,
        lastName,
        company,
        phone,
        answers: JSON.stringify(answers),
        totalScore,
        maxScore,
        percentage,
        tier,
        categoryScores: categoryScores ? JSON.stringify(categoryScores) : null,
      },
    });

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("Error creating response:", error);
    return NextResponse.json({ error: "Failed to save response" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scorecardId = searchParams.get("scorecardId");

    const responses = await db.response.findMany({
      where: scorecardId ? { scorecardId } : undefined,
      orderBy: { completedAt: "desc" },
    });

    return NextResponse.json(responses);
  } catch (error) {
    console.error("Error fetching responses:", error);
    return NextResponse.json({ error: "Failed to fetch responses" }, { status: 500 });
  }
}