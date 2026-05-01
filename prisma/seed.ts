import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create Wealth Builder Scorecard
  const wealthBuilder = await prisma.scorecard.create({
    data: {
      title: "Wealth Builder Assessment",
      description: "Discover your financial personality and get personalized wealth-building strategies.",
      status: "published",
      slug: "wealth-builder",
      theme: "blue",
      leadCapture: true,
      questions: {
        create: [
          {
            text: "How do you currently manage your monthly income?",
            order: 0,
            category: "Financial Habits",
            options: {
              create: [
                { text: "Spend everything, save nothing", points: 0, order: 0 },
                { text: "Save a small portion occasionally", points: 2, order: 1 },
                { text: "Have a consistent savings plan", points: 4, order: 2 },
                { text: "Invest and save systematically", points: 6, order: 3 },
              ],
            },
          },
          {
            text: "What is your primary financial goal right now?",
            order: 1,
            category: "Goal Setting",
            options: {
              create: [
                { text: "Pay off debt", points: 2, order: 0 },
                { text: "Build emergency fund", points: 3, order: 1 },
                { text: "Grow investments", points: 5, order: 2 },
                { text: "Create passive income streams", points: 6, order: 3 },
              ],
            },
          },
          {
            text: "How comfortable are you with investment risk?",
            order: 2,
            category: "Risk Management",
            options: {
              create: [
                { text: "Very uncomfortable", points: 1, order: 0 },
                { text: "Somewhat uncomfortable", points: 2, order: 1 },
                { text: "Moderately comfortable", points: 4, order: 2 },
                { text: "Very comfortable", points: 6, order: 3 },
              ],
            },
          },
          {
            text: "Do you have a written financial plan?",
            order: 3,
            category: "Planning",
            options: {
              create: [
                { text: "No plan at all", points: 0, order: 0 },
                { text: "Mental plan only", points: 2, order: 1 },
                { text: "Basic written plan", points: 4, order: 2 },
                { text: "Detailed plan with milestones", points: 6, order: 3 },
              ],
            },
          },
        ],
      },
      ranges: {
        create: [
          { min: 0, max: 8, title: "Financial Beginner", description: "You are at the starting line of your wealth journey. Focus on building basic financial literacy, creating a budget, and establishing an emergency fund.", color: "red" },
          { min: 9, max: 15, title: "Steady Saver", description: "You have a solid foundation and good habits. Now is the time to optimize your savings rate and explore diversified investments.", color: "orange" },
          { min: 16, max: 24, title: "Wealth Builder", description: "You are well on your way to financial independence. Focus on scaling investments, tax optimization, and exploring alternative income streams.", color: "green" },
        ],
      },
    },
  });

  // Create Burnout Risk Scorecard
  const burnout = await prisma.scorecard.create({
    data: {
      title: "Burnout Risk Assessment",
      description: "Evaluate your current stress levels and work-life balance to prevent burnout.",
      status: "published",
      slug: "burnout-risk",
      theme: "purple",
      leadCapture: true,
      questions: {
        create: [
          {
            text: "How often do you feel exhausted after work?",
            order: 0,
            category: "Energy Levels",
            options: {
              create: [
                { text: "Every single day", points: 0, order: 0 },
                { text: "Most days", points: 1, order: 1 },
                { text: "Occasionally", points: 3, order: 2 },
                { text: "Rarely", points: 5, order: 3 },
              ],
            },
          },
          {
            text: "Do you feel your work is meaningful?",
            order: 1,
            category: "Purpose",
            options: {
              create: [
                { text: "Not at all", points: 0, order: 0 },
                { text: "Rarely", points: 1, order: 1 },
                { text: "Sometimes", points: 3, order: 2 },
                { text: "Absolutely", points: 5, order: 3 },
              ],
            },
          },
          {
            text: "How well do you sleep on work nights?",
            order: 2,
            category: "Recovery",
            options: {
              create: [
                { text: "Very poorly", points: 0, order: 0 },
                { text: "Poorly", points: 1, order: 1 },
                { text: "Okay", points: 3, order: 2 },
                { text: "Very well", points: 5, order: 3 },
              ],
            },
          },
        ],
      },
      ranges: {
        create: [
          { min: 0, max: 5, title: "High Burnout Risk", description: "Immediate action needed. Consider talking to a professional, reducing workload, and prioritizing self-care.", color: "red" },
          { min: 6, max: 10, title: "Moderate Stress", description: "You are managing but treading water. Implement boundaries and schedule regular breaks.", color: "orange" },
          { min: 11, max: 15, title: "Thriving", description: "You have found a healthy balance. Keep doing what you are doing.", color: "green" },
        ],
      },
    },
  });

  // Add sample responses for analytics
  const responses = [
    { scorecardId: wealthBuilder.id, email: "john@example.com", firstName: "John", totalScore: 18, maxScore: 24, percentage: 75, tier: "Wealth Builder", completedAt: new Date("2026-04-01") },
    { scorecardId: wealthBuilder.id, email: "sarah@example.com", firstName: "Sarah", totalScore: 12, maxScore: 24, percentage: 50, tier: "Steady Saver", completedAt: new Date("2026-04-02") },
    { scorecardId: wealthBuilder.id, email: "mike@example.com", firstName: "Mike", totalScore: 6, maxScore: 24, percentage: 25, tier: "Financial Beginner", completedAt: new Date("2026-04-03") },
    { scorecardId: wealthBuilder.id, email: "lisa@example.com", firstName: "Lisa", totalScore: 20, maxScore: 24, percentage: 83, tier: "Wealth Builder", completedAt: new Date("2026-04-05") },
    { scorecardId: wealthBuilder.id, email: "david@example.com", firstName: "David", totalScore: 14, maxScore: 24, percentage: 58, tier: "Steady Saver", completedAt: new Date("2026-04-07") },
    { scorecardId: burnout.id, email: "anna@example.com", firstName: "Anna", totalScore: 4, maxScore: 15, percentage: 27, tier: "High Burnout Risk", completedAt: new Date("2026-04-08") },
    { scorecardId: burnout.id, email: "tom@example.com", firstName: "Tom", totalScore: 12, maxScore: 15, percentage: 80, tier: "Thriving", completedAt: new Date("2026-04-10") },
  ];

  for (const r of responses) {
    await prisma.response.create({ data: r });
  }

  console.log("✅ Seed data created!");
  console.log(`   • Wealth Builder Scorecard (4 questions)`);
  console.log(`   • Burnout Risk Scorecard (3 questions)`);
  console.log(`   • 7 sample responses for analytics`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });