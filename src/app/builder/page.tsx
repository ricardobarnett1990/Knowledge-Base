"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  GripVertical,
  Save,
  Eye,
  Settings,
  Palette,
  Mail,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Question {
  id?: string;
  text: string;
  category?: string;
  order: number;
  options: { id?: string; text: string; points: number; order: number }[];
}

interface ResultRange {
  id?: string;
  min: number;
  max: number;
  title: string;
  description: string;
  color: string;
}

function BuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editId = searchParams.get("id");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("draft");
  const [theme, setTheme] = useState("blue");
  const [leadCapture, setLeadCapture] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [ranges, setRanges] = useState<ResultRange[]>([]);
  const [activeTab, setActiveTab] = useState<"content" | "design" | "settings">("content");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (editId) {
      fetchScorecard(editId);
    } else {
      addQuestion();
    }
  }, [editId]);

  async function fetchScorecard(id: string) {
    try {
      const res = await fetch(`/api/scorecards/${id}`);
      const data = await res.json();
      setTitle(data.title);
      setDescription(data.description || "");
      setStatus(data.status);
      setTheme(data.theme);
      setLeadCapture(data.leadCapture);
      setQuestions(data.questions.map((q: any) => ({
        id: q.id,
        text: q.text,
        category: q.category || "",
        order: q.order,
        options: q.options.map((o: any) => ({
          id: o.id,
          text: o.text,
          points: o.points,
          order: o.order,
        })),
      })));
      setRanges(data.ranges.map((r: any) => ({
        id: r.id,
        min: r.min,
        max: r.max,
        title: r.title,
        description: r.description,
        color: r.color,
      })));
    } catch (error) {
      console.error("Error fetching scorecard:", error);
    }
  }

  function addQuestion() {
    setQuestions([
      ...questions,
      {
        text: "",
        category: "",
        order: questions.length,
        options: [
          { text: "", points: 0, order: 0 },
          { text: "", points: 1, order: 1 },
        ],
      },
    ]);
  }

  function removeQuestion(index: number) {
    if (questions.length <= 1) return;
    const newQuestions = questions.filter((_, i) => i !== index);
    setQuestions(newQuestions.map((q, i) => ({ ...q, order: i })));
  }

  function updateQuestion(index: number, field: keyof Question, value: string) {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setQuestions(newQuestions);
  }

  function addOption(qIndex: number) {
    const newQuestions = [...questions];
    newQuestions[qIndex].options.push({
      text: "",
      points: newQuestions[qIndex].options.length,
      order: newQuestions[qIndex].options.length,
    });
    setQuestions(newQuestions);
  }

  function removeOption(qIndex: number, oIndex: number) {
    if (questions[qIndex].options.length <= 2) return;
    const newQuestions = [...questions];
    newQuestions[qIndex].options = newQuestions[qIndex].options.filter((_, i) => i !== oIndex);
    setQuestions(newQuestions);
  }

  function updateOption(qIndex: number, oIndex: number, field: "text" | "points", value: string | number) {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = {
      ...newQuestions[qIndex].options[oIndex],
      [field]: value,
    };
    setQuestions(newQuestions);
  }

  function addRange() {
    const maxScore = questions.reduce((sum, q) => {
      const maxPoints = Math.max(...q.options.map((o) => o.points));
      return sum + maxPoints;
    }, 0);

    setRanges([
      ...ranges,
      {
        min: 0,
        max: Math.floor(maxScore / 3) || 10,
        title: "",
        description: "",
        color: "blue",
      },
    ]);
  }

  function removeRange(index: number) {
    setRanges(ranges.filter((_, i) => i !== index));
  }

  function updateRange(index: number, field: keyof ResultRange, value: string | number) {
    const newRanges = [...ranges];
    newRanges[index] = { ...newRanges[index], [field]: value };
    setRanges(newRanges);
  }

  async function saveScorecard() {
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }
    if (questions.some((q) => !q.text.trim())) {
      alert("All questions need text");
      return;
    }
    if (questions.some((q) => q.options.some((o) => !o.text.trim()))) {
      alert("All options need text");
      return;
    }

    setIsSaving(true);

    const payload = {
      title,
      description,
      status,
      slug: title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      theme,
      leadCapture,
      questions: questions.map((q) => ({
        text: q.text,
        category: q.category,
        options: q.options.map((o) => ({
          text: o.text,
          points: Number(o.points) || 0,
        })),
      })),
      ranges: ranges.map((r) => ({
        min: Number(r.min) || 0,
        max: Number(r.max) || 0,
        title: r.title,
        description: r.description,
        color: r.color,
      })),
    };

    try {
      const url = editId ? `/api/scorecards/${editId}` : "/api/scorecards";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push("/");
      } else {
        const error = await res.json();
        alert(error.error || "Failed to save");
      }
    } catch (error) {
      console.error("Error saving:", error);
      alert("Failed to save scorecard");
    } finally {
      setIsSaving(false);
    }
  }

  const themeColors = {
    blue: "bg-blue-500",
    green: "bg-emerald-500",
    purple: "bg-violet-500",
    orange: "bg-orange-500",
  };

  const rangeColors = [
    { value: "red", label: "Red", class: "bg-red-500" },
    { value: "orange", label: "Orange", class: "bg-orange-500" },
    { value: "yellow", label: "Yellow", class: "bg-yellow-500" },
    { value: "green", label: "Green", class: "bg-emerald-500" },
    { value: "blue", label: "Blue", class: "bg-blue-500" },
    { value: "purple", label: "Purple", class: "bg-violet-500" },
  ];

  return (
    <div className="min-h-screen bg-secondary-50">
      <header className="bg-white border-b border-secondary-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="p-2 rounded-lg hover:bg-secondary-100 text-secondary-600">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold text-secondary-900">
                  {editId ? "Edit Scorecard" : "Create Scorecard"}
                </h1>
                <p className="text-sm text-secondary-500">
                  {editId ? "Update your scorecard" : "Build a new scorecard from scratch"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {editId && (
                <Link href={`/quiz/${title.toLowerCase().replace(/\s+/g, "-")}`} target="_blank"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-secondary-200 text-secondary-700 hover:bg-secondary-50 text-sm font-medium">
                  <Eye className="w-4 h-4" /> Preview
                </Link>
              )}
              <button onClick={saveScorecard} disabled={isSaving}
                className="inline-flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50">
                <Save className="w-4 h-4" />
                {isSaving ? "Saving..." : "Save Scorecard"}
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            {(["content", "design", "settings"] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={cn("px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize",
                  activeTab === tab ? "border-primary-600 text-primary-700" : "border-transparent text-secondary-500")}>
                {tab === "content" && <span className="flex items-center gap-2"><Plus className="w-4 h-4" /> Content</span>}
                {tab === "design" && <span className="flex items-center gap-2"><Palette className="w-4 h-4" /> Design</span>}
                {tab === "settings" && <span className="flex items-center gap-2"><Settings className="w-4 h-4" /> Settings</span>}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === "content" && (
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-2 space-y-6">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
                <h2 className="text-lg font-semibold text-secondary-900 mb-4">Basic Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">Scorecard Title</label>
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Wealth Builder Assessment"
                      className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1.5">Description</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                      placeholder="What is this scorecard about?" rows={3}
                      className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-secondary-900">Questions</h2>
                  <span className="text-sm text-secondary-500">{questions.length} questions</span>
                </div>
                <div className="space-y-4">
                  {questions.map((q, qIndex) => (
                    <div key={qIndex} className="border border-secondary-200 rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-1 text-secondary-400"><GripVertical className="w-5 h-5" /></div>
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">{qIndex + 1}</span>
                            <input type="text" value={q.text} onChange={(e) => updateQuestion(qIndex, "text", e.target.value)}
                              placeholder="Enter your question..."
                              className="flex-1 px-3 py-2 rounded-lg border border-secondary-200 focus:border-primary-500 outline-none text-sm" />
                            <button onClick={() => removeQuestion(qIndex)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <input type="text" value={q.category} onChange={(e) => updateQuestion(qIndex, "category", e.target.value)}
                            placeholder="Category (e.g., Financial Habits) - optional"
                            className="w-full px-3 py-2 rounded-lg border border-secondary-200 focus:border-primary-500 outline-none text-sm" />
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">Answer Options</p>
                            {q.options.map((o, oIndex) => (
                              <div key={oIndex} className="flex items-center gap-3">
                                <div className="w-4 h-4 rounded-full border-2 border-secondary-300" />
                                <input type="text" value={o.text} onChange={(e) => updateOption(qIndex, oIndex, "text", e.target.value)}
                                  placeholder={`Option ${oIndex + 1}`}
                                  className="flex-1 px-3 py-2 rounded-lg border border-secondary-200 focus:border-primary-500 outline-none text-sm" />
                                <input type="number" value={o.points} onChange={(e) => updateOption(qIndex, oIndex, "points", parseInt(e.target.value) || 0)}
                                  placeholder="Pts" className="w-20 px-3 py-2 rounded-lg border border-secondary-200 outline-none text-sm text-center" />
                                <button onClick={() => removeOption(qIndex, oIndex)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                            <button onClick={() => addOption(qIndex)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-secondary-200 text-secondary-600 hover:bg-secondary-50 text-sm">
                              <Plus className="w-3.5 h-3.5" /> Add Option
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={addQuestion}
                  className="mt-4 w-full py-3 rounded-lg border-2 border-dashed border-secondary-300 text-secondary-500 hover:border-primary-400 hover:text-primary-600 font-medium">
                  + Add Question
                </button>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-secondary-900">Result Ranges</h2>
                  <span className="text-sm text-secondary-500">{ranges.length} ranges</span>
                </div>
                <div className="space-y-3">
                  {ranges.map((r, rIndex) => (
                    <div key={rIndex} className="border border-secondary-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-secondary-700">Range {rIndex + 1}</span>
                        <button onClick={() => removeRange(rIndex)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <label className="block text-xs text-secondary-500 mb-1">Min Score</label>
                          <input type="number" value={r.min} onChange={(e) => updateRange(rIndex, "min", parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 rounded-lg border border-secondary-200 outline-none text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs text-secondary-500 mb-1">Max Score</label>
                          <input type="number" value={r.max} onChange={(e) => updateRange(rIndex, "max", parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 rounded-lg border border-secondary-200 outline-none text-sm" />
                        </div>
                      </div>
                      <input type="text" value={r.title} onChange={(e) => updateRange(rIndex, "title", e.target.value)}
                        placeholder="Result title" className="w-full px-3 py-2 rounded-lg border border-secondary-200 outline-none text-sm mb-2" />
                      <textarea value={r.description} onChange={(e) => updateRange(rIndex, "description", e.target.value)}
                        placeholder="Description..." rows={2}
                        className="w-full px-3 py-2 rounded-lg border border-secondary-200 outline-none text-sm resize-none mb-2" />
                      <div className="flex gap-2">
                        {rangeColors.map((c) => (
                          <button key={c.value} onClick={() => updateRange(rIndex, "color", c.value)}
                            className={cn("w-6 h-6 rounded-full", c.class, r.color === c.value ? "ring-2 ring-offset-2 ring-secondary-400" : "")} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={addRange}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-secondary-200 text-secondary-600 hover:bg-secondary-50 text-sm">
                  <Plus className="w-3.5 h-3.5" /> Add Range
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
                <h3 className="font-semibold text-secondary-900 mb-4">Quick Stats</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-secondary-500">Questions</span><span className="font-medium">{questions.length}</span></div>
                  <div className="flex justify-between"><span className="text-secondary-500">Max Score</span><span className="font-medium">{questions.reduce((sum, q) => sum + Math.max(...q.options.map((o) => o.points)), 0)}</span></div>
                  <div className="flex justify-between"><span className="text-secondary-500">Ranges</span><span className="font-medium">{ranges.length}</span></div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
                <h3 className="font-semibold text-secondary-900 mb-4">Status</h3>
                <select value={status} onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-secondary-200 outline-none text-sm">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {activeTab === "design" && (
          <div className="max-w-2xl">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">Design</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-3">Theme Color</label>
                  <div className="flex gap-3">
                    {Object.entries(themeColors).map(([key, colorClass]) => (
                      <button key={key} onClick={() => setTheme(key)}
                        className={cn("w-12 h-12 rounded-xl", colorClass, theme === key ? "ring-2 ring-offset-2 ring-secondary-400" : "")} />
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t border-secondary-100">
                  <h3 className="font-medium text-secondary-900 mb-3">Preview</h3>
                  <div className={cn("rounded-xl p-8 text-white", themeColors[theme as keyof typeof themeColors])}>
                    <h3 className="text-2xl font-bold mb-2">{title || "Your Scorecard"}</h3>
                    <p className="opacity-90">{description || "Description goes here..."}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-2xl">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">Settings</h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-secondary-600" />
                    <div>
                      <p className="font-medium text-secondary-900">Lead Capture</p>
                      <p className="text-sm text-secondary-500">Require email before showing results</p>
                    </div>
                  </div>
                  <button onClick={() => setLeadCapture(!leadCapture)}
                    className={cn("w-12 h-6 rounded-full relative", leadCapture ? "bg-primary-600" : "bg-secondary-300")}>
                    <span className={cn("absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform", leadCapture ? "translate-x-6" : "translate-x-0.5")} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-secondary-50 flex items-center justify-center">Loading...</div>}>
      <BuilderContent />
    </Suspense>
  );
}