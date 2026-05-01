"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Settings,
  Plus,
  Search,
  Grid3X3,
  List,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Share2,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Scorecard {
  id: string;
  title: string;
  description: string | null;
  status: string;
  slug: string;
  theme: string;
  leadCapture: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { responses: number };
}

export default function DashboardPage() {
  const [scorecards, setScorecards] = useState<Scorecard[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchScorecards();
  }, []);

  async function fetchScorecards() {
    try {
      const res = await fetch("/api/scorecards");
      const data = await res.json();
      setScorecards(data);
    } catch (error) {
      console.error("Error fetching scorecards:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function deleteScorecard(id: string) {
    if (!confirm("Are you sure? This cannot be undone.")) return;
    try {
      await fetch(`/api/scorecards/${id}`, { method: "DELETE" });
      setScorecards(scorecards.filter((s) => s.id !== id));
    } catch (error) {
      console.error("Error deleting scorecard:", error);
    }
  }

  const filtered = scorecards.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: scorecards.length,
    published: scorecards.filter((s) => s.status === "published").length,
    draft: scorecards.filter((s) => s.status === "draft").length,
    responses: scorecards.reduce((sum, s) => sum + (s._count?.responses || 0), 0),
  };

  const themeColors: Record<string, string> = {
    blue: "from-blue-500 to-blue-600",
    green: "from-emerald-500 to-emerald-600",
    purple: "from-violet-500 to-violet-600",
    orange: "from-orange-500 to-orange-600",
  };

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-secondary-200 z-50">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              KB
            </div>
            <span className="font-bold text-lg text-secondary-900">Knowledge Base</span>
          </div>
        </div>
        <nav className="px-4 py-2">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary-50 text-primary-700 font-medium"
          >
            <LayoutDashboard className="w-5 h-5" />
            Scorecards
          </Link>
          <Link
            href="/templates"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50 transition-colors"
          >
            <FileText className="w-5 h-5" />
            Templates
          </Link>
          <Link
            href="/analytics"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50 transition-colors"
          >
            <BarChart3 className="w-5 h-5" />
            Analytics
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50 transition-colors"
          >
            <Settings className="w-5 h-5" />
            Settings
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64">
        {/* Header */}
        <header className="bg-white border-b border-secondary-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900">Your Scorecards</h1>
              <p className="text-secondary-500 text-sm mt-1">
                Manage your scorecards and track performance
              </p>
            </div>
            <Link
              href="/builder"
              className="inline-flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Scorecard
            </Link>
          </div>
        </header>

        <div className="p-8">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-6 mb-8">
            {[
              { label: "Total Scorecards", value: stats.total },
              { label: "Published", value: stats.published },
              { label: "Drafts", value: stats.draft },
              { label: "Total Responses", value: stats.responses },
            ].map((stat) => (
              <div key={stat.label} className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
                <p className="text-secondary-500 text-sm font-medium">{stat.label}</p>
                <p className="text-3xl font-bold text-secondary-900 mt-2">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
              <input
                type="text"
                placeholder="Search scorecards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm"
              />
            </div>
            <div className="flex items-center gap-2 bg-white rounded-lg border border-secondary-200 p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === "grid" ? "bg-secondary-100 text-secondary-900" : "text-secondary-400 hover:text-secondary-600"
                )}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === "list" ? "bg-secondary-100 text-secondary-900" : "text-secondary-400 hover:text-secondary-600"
                )}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scorecards */}
          {isLoading ? (
            <div className="text-center py-20 text-secondary-400">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-secondary-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
                📋
              </div>
              <h3 className="text-lg font-semibold text-secondary-900 mb-2">No scorecards yet</h3>
              <p className="text-secondary-500 mb-6 max-w-md mx-auto">
                Create your first scorecard to start generating leads and insights with Knowledge Base
              </p>
              <Link
                href="/builder"
                className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Scorecard
              </Link>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-3 gap-6">
              {filtered.map((sc) => (
                <div
                  key={sc.id}
                  className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div
                    className={cn(
                      "h-32 bg-gradient-to-br flex items-center justify-center text-white text-3xl font-bold",
                      themeColors[sc.theme] || themeColors.blue
                    )}
                  >
                    {sc.title.charAt(0).toUpperCase()}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-secondary-900 line-clamp-1">{sc.title}</h3>
                      <button className="text-secondary-400 hover:text-secondary-600">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-secondary-500 text-sm mb-3 line-clamp-2">
                      {sc.description || "No description"}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-secondary-500 mb-3">
                      <span>{sc._count?.responses || 0} responses</span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-xs font-medium",
                          sc.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        )}
                      >
                        {sc.status === "published" ? "● Published" : "● Draft"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-secondary-100">
                      <Link
                        href={`/quiz/${sc.slug}`}
                        target="_blank"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-secondary-50 text-secondary-700 text-sm font-medium hover:bg-secondary-100 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </Link>
                      <Link
                        href={`/builder?id=${sc.id}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-secondary-50 text-secondary-700 text-sm font-medium hover:bg-secondary-100 transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteScorecard(sc.id)}
                        className="px-3 py-2 rounded-lg bg-secondary-50 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden">
              <table className="w-full">
                <thead className="bg-secondary-50 border-b border-secondary-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Title</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Status</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Responses</th>
                    <th className="text-left px-6 py-3 text-sm font-medium text-secondary-600">Created</th>
                    <th className="text-right px-6 py-3 text-sm font-medium text-secondary-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((sc) => (
                    <tr key={sc.id} className="border-b border-secondary-100 last:border-0 hover:bg-secondary-50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-secondary-900">{sc.title}</div>
                        <div className="text-sm text-secondary-500">{sc.slug}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "px-2.5 py-1 rounded-full text-xs font-medium",
                            sc.status === "published"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          )}
                        >
                          {sc.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-secondary-600">{sc._count?.responses || 0}</td>
                      <td className="px-6 py-4 text-secondary-500 text-sm">
                        {new Date(sc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/quiz/${sc.slug}`}
                            target="_blank"
                            className="p-2 rounded-lg hover:bg-secondary-100 text-secondary-500"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/builder?id=${sc.id}`}
                            className="p-2 rounded-lg hover:bg-secondary-100 text-secondary-500"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => deleteScorecard(sc.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}