import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const scorecardId = searchParams.get("scorecardId");

    const where = scorecardId ? { scorecardId } : {};

    const [totalLeads, responses, scorecard] = await Promise.all([
      db.response.count({ where }),
      db.response.findMany({
        where,
        orderBy: { completedAt: "desc" },
        take: 100,
      }),
      scorecardId
        ? db.scorecard.findUnique({
            where: { id: scorecardId },
            include: { ranges: true, questions: { include: { options: true } } },
          })
        : null,
    ]);

    // Calculate daily leads (last 30 days)
    const dailyLeads: { date: string; count: number }[] = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const count = responses.filter(
        (r) => r.completedAt.toISOString().split("T")[0] === dateStr
      ).length;
      dailyLeads.push({ date: dateStr, count });
    }

    // Score tiers distribution
    const tierCounts: Record<string, number> = {};
    responses.forEach((r) => {
      tierCounts[r.tier] = (tierCounts[r.tier] || 0) + 1;
    });

    const tierColors: Record<string, string> = {
      "Financial Beginner": "#ef4444",
      "Steady Saver": "#f97316",
      "Wealth Builder": "#22c55e",
      "High Burnout Risk": "#ef4444",
      "Moderate Stress": "#f97316",
      "Thriving": "#22c55e",
    };

    const scoreTiers = Object.entries(tierCounts).map(([name, value]) => ({
      name,
      value,
      color: tierColors[name] || "#3b82f6",
    }));

    // Category scores (if available)
    let categoryScores: { category: string; avgScore: number; avgMax: number; percentage: number }[] = [];

    if (scorecard) {
      const categoryMap: Record<string, { scores: number[]; maxes: number[] }> = {};

      scorecard.questions.forEach((q) => {
        if (q.category) {
          if (!categoryMap[q.category]) {
            categoryMap[q.category] = { scores: [], maxes: [] };
          }
          const maxPoints = Math.max(...q.options.map((o) => o.points));
          categoryMap[q.category].maxes.push(maxPoints);
        }
      });

      responses.forEach((r) => {
        try {
          const answers = JSON.parse(r.answers);
          Object.entries(answers).forEach(([questionId, optionId]) => {
            const question = scorecard.questions.find((q) => q.id === questionId);
            if (question?.category) {
              const option = question.options.find((o) => o.id === optionId);
              if (option) {
                categoryMap[question.category].scores.push(option.points);
              }
            }
          });
        } catch {
          // Skip malformed answers
        }
      });

      categoryScores = Object.entries(categoryMap).map(([category, data]) => {
        const avgScore = data.scores.length > 0 
          ? data.scores.reduce((a, b) => a + b, 0) / data.scores.length 
          : 0;
        const avgMax = data.maxes.reduce((a, b) => a + b, 0);
        return {
          category,
          avgScore: Math.round(avgScore * 10) / 10,
          avgMax: Math.round(avgMax * 10) / 10,
          percentage: avgMax > 0 ? Math.round((avgScore / avgMax) * 100) : 0,
        };
      });
    }

    // Completion rate (assume all who start finish for now)
    const started = totalLeads;
    const finished = totalLeads;
    const completionRate = started > 0 ? Math.round((finished / started) * 100) : 0;

    // Conversion rate (responses with email)
    const withEmail = responses.filter((r) => r.email).length;
    const conversionRate = totalLeads > 0 ? Math.round((withEmail / totalLeads) * 100) : 0;

    return NextResponse.json({
      totalLeads,
      started,
      finished,
      completionRate,
      conversionRate,
      dailyLeads,
      scoreTiers,
      categoryScores,
      recentResponses: responses.slice(0, 10),
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}