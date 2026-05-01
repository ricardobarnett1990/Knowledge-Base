"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Settings,
  User,
  Bell,
  Shield,
  Palette,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"profile" | "notifications" | "security" | "appearance">("profile");
  const [name, setName] = useState("Admin User");
  const [email, setEmail] = useState("admin@knowledgebase.app");
  const [company, setCompany] = useState("Knowledge Base");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
          <Link href="/analytics" className="flex items-center gap-3 px-4 py-3 rounded-lg text-secondary-600 hover:bg-secondary-50">
            <BarChart3 className="w-5 h-5" /> Analytics
          </Link>
          <Link href="/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary-50 text-primary-700 font-medium">
            <Settings className="w-5 h-5" /> Settings
          </Link>
        </nav>
      </aside>

      <main className="ml-64">
        <header className="bg-white border-b border-secondary-200 px-8 py-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">Settings</h1>
            <p className="text-secondary-500 text-sm mt-1">Manage your account and application preferences</p>
          </div>
        </header>

        <div className="p-8 max-w-4xl">
          <div className="flex gap-1 mb-8 border-b border-secondary-200">
            {[
              { id: "profile", label: "Profile", icon: User },
              { id: "notifications", label: "Notifications", icon: Bell },
              { id: "security", label: "Security", icon: Shield },
              { id: "appearance", label: "Appearance", icon: Palette },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                  activeTab === tab.id
                    ? "border-primary-600 text-primary-700"
                    : "border-transparent text-secondary-500 hover:text-secondary-700"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "profile" && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">Profile Information</h2>
              <div className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">Company</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
                  />
                </div>
                <div className="pt-4">
                  <button
                    onClick={handleSave}
                    className={cn(
                      "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-colors",
                      saved
                        ? "bg-emerald-600 text-white"
                        : "bg-primary-600 text-white hover:bg-primary-700"
                    )}
                  >
                    {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                    {saved ? "Saved!" : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">Notification Preferences</h2>
              <div className="space-y-4">
                {[
                  { label: "New lead notifications", desc: "Get notified when someone completes your scorecard", enabled: true },
                  { label: "Weekly summary", desc: "Receive a weekly email with your scorecard performance", enabled: true },
                  { label: "Scorecard completions", desc: "Real-time alerts for every completion", enabled: false },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
                    <div>
                      <p className="font-medium text-secondary-900">{item.label}</p>
                      <p className="text-sm text-secondary-500">{item.desc}</p>
                    </div>
                    <button
                      className={cn(
                        "w-12 h-6 rounded-full relative transition-colors",
                        item.enabled ? "bg-primary-600" : "bg-secondary-300"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform",
                          item.enabled ? "translate-x-6" : "translate-x-0.5"
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">Security</h2>
              <div className="space-y-4 max-w-lg">
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-sm text-amber-800">
                    <strong>Note:</strong> Authentication is currently disabled. When you are ready to add multi-user support, 
                    you can enable OAuth (Google, GitHub) or email/password login without losing any data.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    disabled
                    className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 bg-secondary-50 text-secondary-400 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1.5">New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    disabled
                    className="w-full px-4 py-2.5 rounded-lg border border-secondary-200 bg-secondary-50 text-secondary-400 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-secondary-200">
              <h2 className="text-lg font-semibold text-secondary-900 mb-6">Appearance</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-3">Default Theme</label>
                  <div className="flex gap-3">
                    {[
                      { id: "light", label: "Light", class: "bg-white border-2 border-secondary-200" },
                      { id: "dark", label: "Dark", class: "bg-secondary-900 border-2 border-secondary-700" },
                      { id: "system", label: "System", class: "bg-gradient-to-br from-white to-secondary-900 border-2 border-secondary-200" },
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        className={cn(
                          "w-24 h-24 rounded-xl flex flex-col items-center justify-center gap-2 transition-all",
                          theme.class,
                          theme.id === "light" ? "ring-2 ring-primary-500" : ""
                        )}
                      >
                        <span className={cn("text-xs font-medium", theme.id === "dark" ? "text-white" : "text-secondary-700")}>
                          {theme.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}