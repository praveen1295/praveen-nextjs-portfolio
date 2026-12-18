"use client";

import { FormEvent, useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Edit3,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Send,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  ContactInquiry,
  ProfileData,
  ProjectCategory,
  ProjectItem,
} from "@/types/portfolio";

interface AdminViewProps {
  initialProfile: ProfileData;
  initialProjects: ProjectItem[];
}

interface ProjectFormState {
  name: string;
  category: ProjectCategory;
  badge: string;
  period: string;
  url: string;
  summary: string;
  highlightsText: string;
  stackText: string;
  order: number;
}

interface AnalyticsData {
  summary: {
    totalViews: number;
    uniqueVisitors: number;
    todayViews: number;
  };
  topReferrers: Array<{ _id: string; count: number }>;
  topLocations: Array<{
    _id: { city: string; country: string };
    count: number;
  }>;
  deviceBreakdown: Array<{ _id: string; count: number }>;
  recentVisits: Array<{
    _id: string;
    sourceLabel: string;
    city: string;
    country: string;
    device: string;
    browser: string;
    os: string;
    path: string;
    createdAt: string;
  }>;
}

const EMPTY_PROJECT: ProjectFormState = {
  name: "",
  category: "Software",
  badge: "Full-Stack MERN",
  period: "",
  url: "",
  summary: "",
  highlightsText: "",
  stackText: "",
  order: 1,
};

export default function AdminView({
  initialProfile,
  initialProjects,
}: AdminViewProps) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<
    "projects" | "profile" | "messages" | "analytics"
  >("projects");
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [messages, setMessages] = useState<ContactInquiry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [toast, setToast] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [projForm, setProjForm] = useState<ProjectFormState>(EMPTY_PROJECT);

  const [profForm, setProfForm] = useState({
    name: initialProfile.name || "",
    roleTitle: initialProfile.roleTitle || "",
    availabilityBadge: initialProfile.availabilityBadge || "",
    location: initialProfile.location || "",
    summary: initialProfile.summary || "",
    email: initialProfile.email || "",
    phone: initialProfile.phone || "",
    linkedin: initialProfile.linkedin || "",
    github: initialProfile.github || "",
    skillsJson: JSON.stringify(initialProfile.skills || [], null, 2),
    experiencesJson: JSON.stringify(initialProfile.experiences || [], null, 2),
  });

  const [replyTarget, setReplyTarget] = useState<ContactInquiry | null>(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pb_admin_token");
      if (saved) setToken(saved);
    } catch {}
  }, []);

  const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const handleLogout = () => {
    try {
      localStorage.removeItem("pb_admin_token");
    } catch {}
    setToken("");
    showToast("Logged out");
  };

  const refreshProjects = async () => {
    const { data } = await axios.get<{
      success: boolean;
      projects: ProjectItem[];
    }>("/api/projects?includeHidden=true");
    if (data.success) setProjects(data.projects);
    router.refresh();
  };

  const fetchMessages = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      const { data } = await axios.get<{
        success: boolean;
        messages: ContactInquiry[];
        smtpConfigured: boolean;
      }>("/api/admin/messages", {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (data.success) {
        setMessages(data.messages || []);
        setSmtpConfigured(Boolean(data.smtpConfigured));
      }
    } catch (err) {
      if ((err as AxiosError).response?.status === 401) handleLogout();
    }
  };

  const fetchAnalytics = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      const { data } = await axios.get<{ success: boolean } & AnalyticsData>(
        "/api/analytics",
        {
          headers: { Authorization: `Bearer ${activeToken}` },
        },
      );
      if (data.success) {
        setAnalytics({
          summary: data.summary,
          topReferrers: data.topReferrers || [],
          topLocations: data.topLocations || [],
          deviceBreakdown: data.deviceBreakdown || [],
          recentVisits: data.recentVisits || [],
        });
      }
    } catch (err) {
      if ((err as AxiosError).response?.status === 401) handleLogout();
    }
  };

  useEffect(() => {
    if (token) {
      fetchMessages(token);
      fetchAnalytics(token);
    }
  }, [token]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      const { data } = await axios.post<{
        success: boolean;
        token: string;
        smtpConfigured: boolean;
      }>("/api/admin/login", { password });
      if (data.success && data.token) {
        try {
          localStorage.setItem("pb_admin_token", data.token);
        } catch {}
        setToken(data.token);
        setSmtpConfigured(Boolean(data.smtpConfigured));
        setPassword("");
        showToast("Admin logged in");
      }
    } catch (err) {
      showToast(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          "Invalid password",
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const startEditProject = (p: ProjectItem) => {
    setEditingId(p._id);
    setProjForm({
      name: p.name || "",
      category: p.category || "Software",
      badge: p.badge || "",
      period: p.period || "",
      url: p.url || "",
      summary: p.summary || "",
      highlightsText: (p.highlights || []).join("\n"),
      stackText: (p.stack || []).join(", "),
      order: p.order ?? 1,
    });
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      name: projForm.name,
      category: projForm.category,
      badge: projForm.badge,
      period: projForm.period,
      url: projForm.url,
      summary: projForm.summary,
      highlights: projForm.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      stack: projForm.stackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      order: Number(projForm.order) || 1,
    };

    try {
      if (editingId) {
        await axios.put(
          `/api/admin/projects/${editingId}`,
          payload,
          authHeaders,
        );
        showToast("Project updated");
      } else {
        await axios.post("/api/admin/projects", payload, authHeaders);
        showToast("Project added");
      }
      setEditingId(null);
      setProjForm(EMPTY_PROJECT);
      await refreshProjects();
    } catch (err) {
      showToast(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          "Failed to save project",
      );
    }
  };

  const handleToggleVisibility = async (p: ProjectItem) => {
    const nextVisible = p.isVisible === false;
    try {
      await axios.put(
        `/api/admin/projects/${p._id}`,
        { isVisible: nextVisible },
        authHeaders,
      );
      showToast(
        nextVisible
          ? "Project visible on portfolio"
          : "Project hidden from portfolio",
      );
      await refreshProjects();
    } catch (err) {
      showToast(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          "Visibility update failed",
      );
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await axios.delete(`/api/admin/projects/${id}`, authHeaders);
      showToast("Project deleted");
      await refreshProjects();
    } catch (err) {
      showToast(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          "Delete failed",
      );
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const parsedSkills = JSON.parse(profForm.skillsJson);
      const parsedExp = JSON.parse(profForm.experiencesJson);

      await axios.put(
        "/api/admin/profile",
        {
          name: profForm.name,
          roleTitle: profForm.roleTitle,
          availabilityBadge: profForm.availabilityBadge,
          location: profForm.location,
          summary: profForm.summary,
          email: profForm.email,
          phone: profForm.phone,
          linkedin: profForm.linkedin,
          github: profForm.github,
          skills: parsedSkills,
          experiences: parsedExp,
        },
        authHeaders,
      );
      showToast("Profile & details updated");
      router.refresh();
    } catch (err) {
      showToast(
        (err as Error).message.includes("JSON")
          ? "Invalid JSON in Skills or Experience"
          : "Failed to update profile",
      );
    }
  };

  const openReplyModal = (msg: ContactInquiry) => {
    setReplyTarget(msg);
    setReplySubject(`Re: Portfolio Inquiry from ${msg.name}`);
    setReplyBody(
      `Hi ${msg.name},\n\nThank you for reaching out!\n\nBest regards,\n${profForm.name}`,
    );
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    setSendingReply(true);
    try {
      const { data } = await axios.post<{
        success: boolean;
        emailSent: boolean;
      }>(
        `/api/admin/messages/${replyTarget._id}/reply`,
        { subject: replySubject, body: replyBody },
        authHeaders,
      );
      showToast(
        data.emailSent
          ? `Email sent to ${replyTarget.email}`
          : "Reply saved (SMTP not configured)",
      );
      setReplyTarget(null);
      fetchMessages();
    } catch (err) {
      showToast(
        (err as AxiosError<{ message?: string }>).response?.data?.message ||
          "Failed to send reply",
      );
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await axios.delete(`/api/admin/messages/${id}`, authHeaders);
      showToast("Message deleted");
      fetchMessages();
    } catch {
      showToast("Failed to delete message");
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto py-12">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white px-4 py-3 text-sm font-medium shadow-xl">
            {toast}
          </div>
        )}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-lg space-y-6">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-indigo-500" />
            <h1 className="text-xl font-bold">Portfolio Admin Login</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              required
              placeholder="Enter ADMIN_PASSWORD"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white px-4 py-3 text-sm font-medium shadow-xl">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["projects", `Projects (${projects.length})`],
              ["profile", "Profile & Details"],
              ["messages", `Messages (${messages.length})`],
              ["analytics", "Analytics"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${
                tab === key
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              }`}
            >
              {key === "analytics" && <BarChart3 className="w-3.5 h-3.5" />}
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 text-red-500 px-3 py-1.5 text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {tab === "projects" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveProject}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 h-fit"
          >
            <h2 className="text-base font-bold flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              {editingId ? "Edit Project" : "Add New Project"}
            </h2>
            <input
              type="text"
              required
              placeholder="Project Name"
              value={projForm.name}
              onChange={(e) =>
                setProjForm({ ...projForm, name: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={projForm.category}
                onChange={(e) =>
                  setProjForm({
                    ...projForm,
                    category: e.target.value as ProjectCategory,
                  })
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              >
                <option value="Software">Software & Full-Stack</option>
                <option value="Automation">
                  Industrial Automation & Mechanical
                </option>
              </select>
              <input
                type="text"
                required
                placeholder="Badge"
                value={projForm.badge}
                onChange={(e) =>
                  setProjForm({ ...projForm, badge: e.target.value })
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Period"
                value={projForm.period}
                onChange={(e) =>
                  setProjForm({ ...projForm, period: e.target.value })
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="Live URL (optional)"
                value={projForm.url}
                onChange={(e) =>
                  setProjForm({ ...projForm, url: e.target.value })
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Display Order (1 = Sabse Upar)
              </label>
              <input
                type="number"
                min={1}
                required
                placeholder="Order (e.g. 1, 2, 3)"
                value={projForm.order}
                onChange={(e) =>
                  setProjForm({ ...projForm, order: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Project summary..."
              value={projForm.summary}
              onChange={(e) =>
                setProjForm({ ...projForm, summary: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Highlights (one per line)"
              value={projForm.highlightsText}
              onChange={(e) =>
                setProjForm({ ...projForm, highlightsText: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Tech stack (comma separated)"
              value={projForm.stackText}
              onChange={(e) =>
                setProjForm({ ...projForm, stackText: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-sm font-semibold"
              >
                <Save className="w-4 h-4" />{" "}
                {editingId ? "Update Project" : "Add Project"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setProjForm(EMPTY_PROJECT);
                  }}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {projects.map((p) => (
              <div
                key={p._id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-indigo-500">
                    {p.badge} · {p.period}
                  </div>
                  <div className="font-bold">{p.name}</div>
                  <p className="text-xs text-slate-500 mt-1">{p.summary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    title={
                      p.isVisible === false
                        ? "Show on portfolio"
                        : "Hide from portfolio"
                    }
                    onClick={() => handleToggleVisibility(p)}
                    className={`rounded-lg border border-slate-200 dark:border-slate-700 p-2 ${
                      p.isVisible === false
                        ? "text-amber-500 hover:text-emerald-500"
                        : "hover:text-amber-500"
                    }`}
                  >
                    {p.isVisible === false ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditProject(p)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 hover:text-indigo-500"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(p._id)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-base font-bold">
            Edit Portfolio Profile &amp; Resume Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Full Name"
              value={profForm.name}
              onChange={(e) =>
                setProfForm({ ...profForm, name: e.target.value })
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Role Title"
              value={profForm.roleTitle}
              onChange={(e) =>
                setProfForm({ ...profForm, roleTitle: e.target.value })
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Availability Badge"
              value={profForm.availabilityBadge}
              onChange={(e) =>
                setProfForm({ ...profForm, availabilityBadge: e.target.value })
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Location"
              value={profForm.location}
              onChange={(e) =>
                setProfForm({ ...profForm, location: e.target.value })
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              value={profForm.email}
              onChange={(e) =>
                setProfForm({ ...profForm, email: e.target.value })
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Phone"
              value={profForm.phone}
              onChange={(e) =>
                setProfForm({ ...profForm, phone: e.target.value })
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Professional Summary"
            value={profForm.summary}
            onChange={(e) =>
              setProfForm({ ...profForm, summary: e.target.value })
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Skills (JSON)
              </label>
              <textarea
                rows={8}
                value={profForm.skillsJson}
                onChange={(e) =>
                  setProfForm({ ...profForm, skillsJson: e.target.value })
                }
                className="w-full font-mono text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Experiences (JSON)
              </label>
              <textarea
                rows={8}
                value={profForm.experiencesJson}
                onChange={(e) =>
                  setProfForm({ ...profForm, experiencesJson: e.target.value })
                }
                className="w-full font-mono text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 text-sm font-semibold"
          >
            <Save className="w-4 h-4" /> Save All Profile Changes
          </button>
        </form>
      )}

      {tab === "messages" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs text-slate-500">
            Email Reply Engine:{" "}
            <strong
              className={smtpConfigured ? "text-emerald-500" : "text-amber-500"}
            >
              {smtpConfigured
                ? "SMTP Active (Nodemailer)"
                : "SMTP Not Configured (Replies saved to DB)"}
            </strong>
          </div>

          {messages.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
              No messages yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m._id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold">{m.name}</span>{" "}
                    <span className="text-xs text-indigo-500">
                      &lt;{m.email}&gt;
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      m.status === "REPLIED"
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-amber-500/15 text-amber-500"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {m.message}
                </p>
                {m.status === "REPLIED" && m.replyBody && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 text-xs border-l-2 border-emerald-500">
                    <strong>Replied ({m.replySubject}):</strong> {m.replyBody}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openReplyModal(m)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" /> Reply via Email
                  </button>
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent("Re: Portfolio Inquiry")}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    <Mail className="w-3.5 h-3.5" /> Open Mail App
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(m._id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs text-red-500 ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "analytics" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">
              Visitor Analytics (MongoDB + Vercel Headers)
            </h2>
            <button
              type="button"
              onClick={() => fetchAnalytics()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500">Total Page Views</div>
              <div className="text-3xl font-extrabold text-indigo-500 mt-1">
                {analytics?.summary.totalViews ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500">Unique Visitors</div>
              <div className="text-3xl font-extrabold text-emerald-500 mt-1">
                {analytics?.summary.uniqueVisitors ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500">Views Today</div>
              <div className="text-3xl font-extrabold text-amber-500 mt-1">
                {analytics?.summary.todayViews ?? 0}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Top Sources
              </h3>
              {(analytics?.topReferrers || []).map((r) => (
                <div key={r._id} className="flex justify-between text-sm">
                  <span>{r._id || "Direct"}</span>
                  <span className="font-semibold">{r.count}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Top Locations
              </h3>
              {(analytics?.topLocations || []).map((loc, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>
                    {loc._id.city}, {loc._id.country}
                  </span>
                  <span className="font-semibold">{loc.count}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Devices
              </h3>
              {(analytics?.deviceBreakdown || []).map((d) => (
                <div key={d._id} className="flex justify-between text-sm">
                  <span>{d._id}</span>
                  <span className="font-semibold">{d.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
            <h3 className="text-sm font-bold mb-3">Recent Visits</h3>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Time</th>
                  <th className="py-2 pr-3">Source</th>
                  <th className="py-2 pr-3">Location</th>
                  <th className="py-2 pr-3">Device / Browser</th>
                </tr>
              </thead>
              <tbody>
                {(analytics?.recentVisits || []).map((v) => (
                  <tr
                    key={v._id}
                    className="border-b border-slate-100 dark:border-slate-800/60"
                  >
                    <td className="py-2 pr-3">
                      {new Date(v.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2 pr-3 font-medium text-indigo-500">
                      {v.sourceLabel}
                    </td>
                    <td className="py-2 pr-3">
                      {v.city}, {v.country}
                    </td>
                    <td className="py-2 pr-3">
                      {v.device} · {v.browser} ({v.os})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {replyTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          onClick={() => setReplyTarget(null)}
        >
          <form
            onSubmit={handleSendReply}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold">
              Reply to {replyTarget.name} ({replyTarget.email})
            </h3>
            <input
              type="text"
              required
              value={replySubject}
              onChange={(e) => setReplySubject(e.target.value)}
              placeholder="Email Subject"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <textarea
              rows={5}
              required
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Write your reply..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingReply}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 text-sm font-semibold disabled:opacity-60"
              >
                <Send className="w-4 h-4" />{" "}
                {sendingReply ? "Sending..." : "Send Email Reply"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
