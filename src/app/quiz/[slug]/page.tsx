"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";

interface Scorecard {
  id: string;
  title: string;
  description: string | null;
  theme: string;
  leadCapture: boolean;
  questions: Question[];
  ranges: ResultRange[];
}

interface Question {
  id: string;
  text: string;
  category: string | null;
  options: Option[];
}

interface Option {
  id: string;
  text: string;
  points: number;
}

interface ResultRange {
  id: string;
  min: number;
  max: number;
  title: string;
  description: string;
  color: string;
}

function QuizContent() {
  const params = useParams();
  const slug = params.slug as string;

  const [scorecard, setScorecard] = useState<Scorecard | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showLeadForm, setShowLeadForm] = useState(false);

  // Lead capture fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappConsent, setWhatsappConsent] = useState(false);

  const [result, setResult] = useState<{
    totalScore: number;
    maxScore: number;
    percentage: number;
    tier: ResultRange | null;
    categoryScores: Record<string, { score: number; max: number; percentage: number }>;
  } | null>(null);

  const [whatsappSent, setWhatsappSent] = useState(false);
  const [sendingWhatsapp, setSendingWhatsapp] = useState(false);

  useEffect(() => {
    fetchScorecard();
  }, [slug]);

  async function fetchScorecard() {
    try {
      const res = await fetch("/api/scorecards");
      const data = await res.json();
      const found = data.find((s: any) => s.slug === slug);
      if (found) {
        setScorecard(found);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  function selectOption(questionId: string, optionId: string) {
    setAnswers({ ...answers, [questionId]: optionId });
  }

  function nextQuestion() {
    if (!scorecard) return;
    const q = scorecard.questions[currentQuestion];
    if (!answers[q.id]) return;

    if (currentQuestion === scorecard.questions.length - 1) {
      if (scorecard.leadCapture) {
        setShowLeadForm(true);
      } else {
        calculateResults();
      }
    } else {
      setCurrentQuestion(currentQuestion + 1);
    }
  }

  function prevQuestion() {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  }

  function calculateResults() {
    if (!scorecard) return;

    let totalScore = 0;
    let maxScore = 0;
    const categoryScores: Record<string, { score: number; max: number }> = {};

    scorecard.questions.forEach((q) => {
      const selectedOptionId = answers[q.id];
      const selectedOption = q.options.find((o) => o.id === selectedOptionId);
      const maxPoints = Math.max(...q.options.map((o) => o.points));

      if (selectedOption) {
        totalScore += selectedOption.points;
      }
      maxScore += maxPoints;

      if (q.category) {
        if (!categoryScores[q.category]) {
          categoryScores[q.category] = { score: 0, max: 0 };
        }
        if (selectedOption) {
          categoryScores[q.category].score += selectedOption.points;
        }
        categoryScores[q.category].max += maxPoints;
      }
    });

    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    const tier = scorecard.ranges.find(
      (r) => totalScore >= r.min && totalScore <= r.max
    ) || scorecard.ranges[scorecard.ranges.length - 1] || null;

    const formattedCategoryScores: Record<string, { score: number; max: number; percentage: number }> = {};
    Object.entries(categoryScores).forEach(([cat, data]) => {
      formattedCategoryScores[cat] = {
        ...data,
        percentage: data.max > 0 ? Math.round((data.score / data.max) * 100) : 0,
      };
    });

    const resultData = {
      totalScore,
      maxScore,
      percentage,
      tier,
      categoryScores: formattedCategoryScores,
    };

    setResult(resultData);

    // Save response
    saveResponse(totalScore, maxScore, percentage, tier?.title || "", formattedCategoryScores);

    // Auto-send WhatsApp if consented
    if (whatsappConsent && phone) {
      sendWhatsAppResults(resultData, phone);
    }
  }

  async function saveResponse(
    totalScore: number,
    maxScore: number,
    percentage: number,
    tier: string,
    categoryScores: Record<string, any>
  ) {
    if (!scorecard) return;

    try {
      await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scorecardId: scorecard.id,
          email: email || null,
          firstName: fullName.split(" ")[0] || null,
          lastName: fullName.split(" ").slice(1).join(" ") || null,
          company: null,
          phone: phone || null,
          answers,
          totalScore,
          maxScore,
          percentage,
          tier,
          categoryScores,
        }),
      });
    } catch (error) {
      console.error("Error saving response:", error);
    }
  }

  async function sendWhatsAppResults(resultData: any, toPhone: string) {
    setSendingWhatsapp(true);
    try {
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: toPhone,
          scorecardTitle: scorecard?.title,
          totalScore: resultData.totalScore,
          maxScore: resultData.maxScore,
          percentage: resultData.percentage,
          tier: resultData.tier?.title,
          categoryScores: resultData.categoryScores,
        }),
      });

      if (res.ok) {
        setWhatsappSent(true);
      }
    } catch (error) {
      console.error("WhatsApp send failed:", error);
    } finally {
      setSendingWhatsapp(false);
    }
  }

  function generateWhatsAppLink(): string {
    if (!result || !scorecard) return "";

    const tierText = result.tier ? `*${result.tier.title}*` : "";
    const scoreText = `*Score: ${result.percentage}%* (${result.totalScore}/${result.maxScore})`;

    let message = `🎯 *${scorecard.title} - Results*\n\n`;
    message += `${scoreText}\n`;
    message += `${tierText}\n\n`;

    if (Object.keys(result.categoryScores).length > 0) {
      message += `*Category Breakdown:*\n`;
      Object.entries(result.categoryScores).forEach(([cat, data]: [string, any]) => {
        message += `• ${cat}: ${data.percentage}%\n`;
      });
      message += `\n`;
    }

    message += `View full report: ${window.location.origin}/quiz/${slug}`;

    const cleanPhone = phone.replace(/\D/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      alert("Please enter your name");
      return;
    }
    if (!email.trim()) {
      alert("Please enter your email");
      return;
    }
    if (!phone.trim()) {
      alert("Please enter your phone number");
      return;
    }
    calculateResults();
  }

  const themeColors: Record<string, string> = {
    blue: "from-blue-500 to-blue-600",
    green: "from-emerald-500 to-emerald-600",
    purple: "from-violet-500 to-violet-600",
    orange: "from-orange-500 to-orange-600",
  };

  const rangeColorClasses: Record<string, string> = {
    red: "text-red-600 border-red-500",
    orange: "text-orange-600 border-orange-500",
    yellow: "text-yellow-600 border-yellow-500",
    green: "text-emerald-600 border-emerald-500",
    blue: "text-blue-600 border-blue-500",
    purple: "text-violet-600 border-violet-500",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-secondary-500">Loading...</div>
      </div>
    );
  }

  if (!scorecard) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-secondary-900 mb-2">Scorecard Not Found</h1>
          <p className="text-secondary-500">This scorecard does not exist or has been removed.</p>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen bg-secondary-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg border border-secondary-200 overflow-hidden">
            <div className={cn("bg-gradient-to-br p-8 text-white text-center", themeColors[scorecard.theme])}>
              <p className="text-sm opacity-90 mb-2">Your Overall Score</p>
              <div className="text-5xl font-bold mb-2">{result.percentage}%</div>
              <p className="text-lg opacity-90">{result.totalScore} / {result.maxScore} points</p>
            </div>
            <div className="p-8">
              {result.tier && (
                <div className="text-center mb-8">
                  <h2 className={cn("text-2xl font-bold mb-3", rangeColorClasses[result.tier.color]?.split(" ")[0] || "text-secondary-900")}>
                    {result.tier.title}
                  </h2>
                  <p className="text-secondary-600 leading-relaxed">{result.tier.description}</p>
                </div>
              )}

              {Object.keys(result.categoryScores).length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-secondary-900 mb-4">Category Breakdown</h3>
                  <div className="space-y-4">
                    {Object.entries(result.categoryScores).map(([category, data]: [string, any]) => (
                      <div key={category}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-secondary-700">{category}</span>
                          <span className="text-sm font-semibold text-secondary-900">{data.percentage}%</span>
                        </div>
                        <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${data.percentage}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WhatsApp Actions */}
              <div className="border-t border-secondary-100 pt-6 mb-6">
                <h3 className="text-sm font-semibold text-secondary-900 mb-3">Get Results on WhatsApp</h3>

                {whatsappSent ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-emerald-800">Results sent to WhatsApp!</p>
                      <p className="text-sm text-emerald-600">Check your messages for the full report.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Option 1: Auto-send via API (if configured) */}
                    <button
                      onClick={() => phone && sendWhatsAppResults(result, phone)}
                      disabled={sendingWhatsapp || !phone}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {sendingWhatsapp ? (
                        <>
                          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Sending...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.13 1.56 5.931L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                          </svg>
                          Send Results to WhatsApp
                        </>
                      )}
                    </button>

                    {/* Option 2: WhatsApp Link (always works, no API needed) */}
                    <a
                      href={generateWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-secondary-100 text-secondary-700 py-3 rounded-lg font-medium hover:bg-secondary-200 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.13 1.56 5.931L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      Open in WhatsApp (Manual Send)
                    </a>
                  </div>
                )}
              </div>

              <div className="text-center">
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors"
                >
                  Retake Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showLeadForm) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg border border-secondary-200 p-8 max-w-md w-full">
          <div className="text-center mb-6">
            <div className={cn("w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white text-2xl", themeColors[scorecard.theme])}>
              📧
            </div>
            <h2 className="text-xl font-bold text-secondary-900 mb-2">Almost There!</h2>
            <p className="text-secondary-500">Enter your details to see your personalized results.</p>
          </div>
          <form onSubmit={handleLeadSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="John Doe"
                className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="+1 234 567 8900"
                className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
              />
              <p className="text-xs text-secondary-400 mt-1">Include country code (e.g., +1 for US)</p>
            </div>

            <div className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
              <input
                type="checkbox"
                id="whatsapp-consent"
                checked={whatsappConsent}
                onChange={(e) => setWhatsappConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-emerald-300 focus:ring-emerald-500"
              />
              <label htmlFor="whatsapp-consent" className="text-sm text-emerald-800 cursor-pointer">
                <span className="font-medium">Send results to my WhatsApp</span>
                <p className="text-emerald-600 text-xs mt-0.5">Get your scorecard results delivered instantly via WhatsApp message.</p>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              See My Results
            </button>
            <p className="text-xs text-secondary-400 text-center">
              We respect your privacy. Unsubscribe anytime.
            </p>
          </form>
        </div>
      </div>
    );
  }

  const q = scorecard.questions[currentQuestion];
  const progress = ((currentQuestion) / scorecard.questions.length) * 100;

  return (
    <div className="min-h-screen bg-secondary-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg border border-secondary-200 overflow-hidden">
          <div className={cn("bg-gradient-to-br p-8 text-white", themeColors[scorecard.theme])}>
            <h1 className="text-2xl font-bold mb-2">{scorecard.title}</h1>
            <p className="opacity-90">{scorecard.description}</p>
          </div>
          <div className="p-8">
            <div className="mb-6">
              <div className="h-1 bg-secondary-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-sm text-secondary-500 mt-2">
                Question {currentQuestion + 1} of {scorecard.questions.length}
              </p>
            </div>

            <h2 className="text-lg font-semibold text-secondary-900 mb-6">{q.text}</h2>

            <div className="space-y-3">
              {q.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => selectOption(q.id, option.id)}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4",
                    answers[q.id] === option.id
                      ? "border-primary-500 bg-primary-50"
                      : "border-secondary-200 hover:border-primary-300 hover:bg-secondary-50"
                  )}
                >
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex-shrink-0 transition-colors",
                    answers[q.id] === option.id ? "border-primary-500 bg-primary-500" : "border-secondary-300"
                  )}>
                    {answers[q.id] === option.id && <div className="w-full h-full flex items-center justify-center"><div className="w-2 h-2 bg-white rounded-full" /></div>}
                  </div>
                  <span className="text-secondary-700">{option.text}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mt-8 pt-6 border-t border-secondary-100">
              <button onClick={prevQuestion} disabled={currentQuestion === 0}
                className="px-5 py-2.5 rounded-lg border border-secondary-200 text-secondary-600 hover:bg-secondary-50 disabled:opacity-50 transition-colors">
                Back
              </button>
              <button onClick={nextQuestion} disabled={!answers[q.id]}
                className="px-5 py-2.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 transition-colors font-medium">
                {currentQuestion === scorecard.questions.length - 1 ? "Finish" : "Next"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function QuizPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-secondary-50 flex items-center justify-center">Loading...</div>}>
      <QuizContent />
    </Suspense>
  );
}