"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Settings,
  Plus,
  ArrowRight,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

const templates = [
  {
    id: "wealth-builder",
    title: "Wealth Builder Assessment",
    description: "Discover your financial personality and get personalized wealth-building strategies.",
    theme: "blue",
    questions: 4,
    color: "from-blue-500 to-blue-600",
  },
  {
    id: "burnout-risk",
    title: "Burnout Risk Assessment",
    description: "Evaluate your current stress levels and work-life balance to prevent burnout.",
    theme: "purple",
    questions: 3,
    color: "from-violet-500 to-violet-600",
  },
  {
    id: "leadership-style",
    title: "Leadership Style Quiz",
    description: "Discover your natural leadership approach and how to leverage it effectively.",
    theme: "green",
    questions: 3,
    color: "from-emerald-500 to-emerald-600",
  },
  {
    id: "marketing-readiness",
    title: "Marketing Readiness Scorecard",
    description: "Assess your marketing maturity across key channels and strategies.",
    theme: "orange",
    questions: 5,
    color: "from-orange-500 to-orange-600",
  },
  {
    id: "customer-satisfaction",
    title: "Customer Satisfaction Survey",
    description: "Measure customer happiness and identify areas for improvement.",
    theme: "blue",
    questions: 6,
    color: "from-blue-400 to-blue-500",
  },
  {
    id: "product-fit",
    title: "Product-Market Fit Survey",
    description: "Determine how well your product meets market needs.",
    theme: "purple",
    questions: 4,
    color: "from-violet-400 to-violet-500",
  },
];

export default function TemplatesPage() {
  const router = useRouter();
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  function useTemplate(templateId: string) {
    router.push(`/builder?template=${templateId}`);
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-secondary-200 z-50">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">KB</div>
            <span className="font-bold text-lg text-secondary-900">Knowledge Base</span>
          </div>
        </div>
        <nav className="px-4 py-2">
          <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50">
            <LayoutDashboard className="w-5 h-5" /> Scorecards
          </Link>
          <Link href="/templates" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary-50 text-primary-700 font-medium">
            <FileText className="w-5 h-5" /> Templates
          </Link>
          <Link href="/analytics" className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50">
            <BarChart3 className="w-5 h-5" /> Analytics
          </Link>
          <Link href="/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50">
            <Settings className="w-5 h-5" /> Settings
          </Link>
        </nav>
      </aside>

      <main className="ml-64">
        <header className="bg-white border-b border-secondary-200 px-8 py-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">Templates</h1>
            <p className="text-secondary-500 text-sm mt-1">Start with a pre-built scorecard and customize it for your needs</p>
          </div>
        </header>

        <div className="p-8">
          <div className="grid grid-cols-3 gap-6">
            {templates.map((template) => (
              <div
                key={template.id}
                className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden hover:shadow-md transition-all cursor-pointer group"
                onMouseEnter={() => setHoveredTemplate(template.id)}
                onMouseLeave={() => setHoveredTemplate(null)}
                onClick={() => useTemplate(template.id)}
              >
                <div className={cn("h-36 bg-gradient-to-br flex items-center justify-center text-white relative", template.color)}>
                  <span className="text-4xl font-bold opacity-30">{template.title.charAt(0)}</span>
                  <div className={cn(
                    "absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity",
                    hoveredTemplate === template.id ? "opacity-100" : "opacity-0"
                  )}>
                    <div className="bg-white text-secondary-900 px-4 py-2 rounded-lg font-medium flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Use Template
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-secondary-900 mb-2">{template.title}</h3>
                  <p className="text-sm text-secondary-500 mb-4 line-clamp-2">{template.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-secondary-400">{template.questions} questions</span>
                    <div className="flex items-center gap-1 text-primary-600 text-sm font-medium">
                      Use <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-secondary-500 mb-4">Want to build something custom?</p>
            <Link
              href="/builder"
              className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create from Scratch
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}