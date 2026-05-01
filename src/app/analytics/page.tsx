"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Settings,
  Users,
  TrendingUp,
  Clock,
  MousePointerClick,
  ArrowUpRight,
  Download,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

interface AnalyticsData {
  totalLeads: number;
  started: number;
  finished: number;
  completionRate: number;
  conversionRate: number;
  dailyLeads: { date: string; count: number }[];
  scoreTiers: { name: string; value: number; color: string }[];
  categoryScores: { category: string; avgScore: number; avgMax: number; percentage: number }[];
  recentResponses: any[];
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedScorecard, setSelectedScorecard] = useState<string>("");
  const [scorecards, setScorecards] = useState<any[]>([]);

  useEffect(() => {
    fetchScorecards();
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedScorecard]);

  async function fetchScorecards() {
    try {
      const res = await fetch("/api/scorecards");
      const data = await res.json();
      setScorecards(data);
    } catch (error) {
      console.error("Error:", error);
    }
  }

  async function fetchAnalytics() {
    try {
      const url = selectedScorecard
        ? `/api/analytics?scorecardId=${selectedScorecard}`
        : "/api/analytics";
      const res = await fetch(url);
      const analyticsData = await res.json();
      setData(analyticsData);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  function exportCSV() {
    if (!data?.recentResponses.length) return;

    const headers = ["Date", "Email", "First Name", "Last Name", "Company", "Score", "Max Score", "Percentage", "Tier"];
    const rows = data.recentResponses.map((r) => [
      new Date(r.completedAt).toLocaleDateString(),
      r.email || "",
      r.firstName || "",
      r.lastName || "",
      r.company || "",
      r.totalScore,
      r.maxScore,
      r.percentage + "%",
      r.tier,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads-export.csv";
    a.click();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-secondary-500">Loading analytics...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-secondary-500">No data available</div>
      </div>
    );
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
          <Link href="/templates" className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50">
            <FileText className="w-5 h-5" /> Templates
          </Link>
          <Link href="/analytics" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary-50 text-primary-700 font-medium">
            <BarChart3 className="w-5 h-5" /> Analytics
          </Link>
          <Link href="/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50">
            <Settings className="w-5 h-5" /> Settings
          </Link>
        </nav>
      </aside>

      <main className="ml-64">
        <header className="bg-white border-b border-secondary-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900">Analytics Dashboard</h1>
              <p className="text-secondary-500 text-sm mt-1">Track leads, conversions, and scorecard performance</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={selectedScorecard}
                onChange={(e) => setSelectedScorecard(e.target.value)}
                className="px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 outline-none text-sm bg-white"
              >
                <option value="">All Scorecards</option>
                {scorecards.map((sc) => (
                  <option key={sc.id} value={sc.id}>{sc.title}</option>
                ))}
              </select>
              <button
                onClick={exportCSV}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-secondary-200 text-secondary-700 hover:bg-secondary-50 text-sm font-medium"
              >
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-sm text-secondary-500">Total Leads</span>
              </div>
              <p className="text-3xl font-bold text-secondary-900">{data.totalLeads.toLocaleString()}</p>
              <div className="flex items-center gap-1 mt-2 text-sm text-emerald-600">
                <ArrowUpRight className="w-4 h-4" />
                <span>All time</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-sm text-secondary-500">Completion Rate</span>
              </div>
              <p className="text-3xl font-bold text-secondary-900">{data.completionRate}%</p>
              <div className="mt-2 h-2 bg-secondary-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${data.completionRate}%` }} />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                  <MousePointerClick className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-sm text-secondary-500">Conversion Rate</span>
              </div>
              <p className="text-3xl font-bold text-secondary-900">{data.conversionRate}%</p>
              <div className="mt-2 h-2 bg-secondary-100 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${data.conversionRate}%` }} />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
                <span className="text-sm text-secondary-500">Started / Finished</span>
              </div>
              <p className="text-3xl font-bold text-secondary-900">{data.started} <span className="text-lg text-secondary-400">/ {data.finished}</span></p>
              <div className="flex items-center gap-1 mt-2 text-sm text-secondary-500">
                <span>{data.finished} completed</span>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h3 className="text-lg font-semibold text-secondary-900 mb-6">Daily Leads (Last 30 Days)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.dailyLeads}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(value) => new Date(value).toLocaleDateString("en", { month: "short", day: "numeric" })}
                      stroke="#94a3b8"
                      fontSize={12}
                    />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h3 className="text-lg font-semibold text-secondary-900 mb-6">Score Tiers Distribution</h3>
              <div className="h-64 flex items-center justify-center">
                {data.scoreTiers.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.scoreTiers}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {data.scoreTiers.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-secondary-400">No data yet</p>
                )}
              </div>
              <div className="flex flex-wrap gap-4 justify-center mt-4">
                {data.scoreTiers.map((tier) => (
                  <div key={tier.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tier.color }} />
                    <span className="text-sm text-secondary-600">{tier.name} ({tier.value})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {data.categoryScores.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200 mb-8">
              <h3 className="text-lg font-semibold text-secondary-900 mb-6">Average Scores by Category</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryScores} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `${v}%`} />
                    <YAxis type="category" dataKey="category" stroke="#94a3b8" fontSize={12} width={120} />
                    <Tooltip 
                      formatter={(value: number) => [`${value}%`, "Average Score"]}
                      contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
                    />
                    <Bar dataKey="percentage" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-secondary-200">
              <h3 className="text-lg font-semibold text-secondary-900">Recent Leads</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary-50">
                  <tr>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Date</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Name</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Email</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Company</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Score</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentResponses.map((response) => (
                    <tr key={response.id} className="border-b border-secondary-100 last:border-0 hover:bg-secondary-50">
                      <td className="px-6 py-4 text-sm text-secondary-600">{new Date(response.completedAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm font-medium text-secondary-900">{response.firstName || "Anonymous"} {response.lastName || ""}</td>
                      <td className="px-6 py-4 text-sm text-secondary-600">{response.email || "—"}</td>
                      <td className="px-6 py-4 text-sm text-secondary-600">{response.company || "—"}</td>
                      <td className="px-6 py-4 text-sm font-medium text-secondary-900">{response.totalScore}/{response.maxScore} ({response.percentage}%)</td>
                      <td className="px-6 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary-100 text-secondary-700">{response.tier}</span></td>
                    </tr>
                  ))}
                  {data.recentResponses.length === 0 && (
                    <tr><td colSpan={6} className="px-6 py-12 text-center text-secondary-400">No responses yet. Share your scorecard to start collecting leads.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}