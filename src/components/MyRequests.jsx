import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  X,
  LogIn,
  Loader2,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Tag,
  MessageCircle,
  Notebook,
  RefreshCw,
  Inbox,
  AlertCircle,
} from "lucide-react";
import axios from "axios";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import ContactActions from "./ContactActions";
import { useAuth } from "../context/authContext";

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(value) {
  if (!value) return "";
  const parts = String(value).split(":");
  let hours = Number(parts[0]);
  const minutes = parts[1] || "00";
  if (Number.isNaN(hours)) return value;
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

function timeWindow(start, end) {
  const s = formatTime(start);
  const e = formatTime(end);
  if (s && e) return `${s} – ${e}`;
  if (s) return `From ${s}`;
  if (e) return `Until ${e}`;
  return "Any time";
}

function StatChip({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-white/5 bg-[#111822] px-4 py-3 shadow-lg">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={14} className="text-cyan-400 shrink-0" />}
        <p className="text-xs text-gray-400">{label}</p>
      </div>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

export default function MyRequests() {
  const navigate = useNavigate();
  const { user: authUser, loading: authLoading } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(null);

  const [form, setForm] = useState({
    source: "",
    destination: "",
    request_date: "",
    start_time: "",
    end_time: "",
    note: "",
  });

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [matching, setMatching] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get("/api/request/getMyRequests", {
        withCredentials: true,
      });

      setRequests(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.error || "Could not load your requests",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && authUser) {
      fetchRequests();
    }
  }, [authLoading, authUser, fetchRequests]);

  useEffect(() => {
    let timer;

    if (isModalOpen && !authUser && redirectCountdown !== null) {
      if (redirectCountdown > 0) {
        timer = setTimeout(() => {
          setRedirectCountdown((prev) => prev - 1);
        }, 1000);
      } else {
        setIsModalOpen(false);
        navigate("/signin");
      }
    }

    return () => clearTimeout(timer);
  }, [isModalOpen, authUser, redirectCountdown, navigate]);

  const handleOpenModal = () => {
    setIsModalOpen(true);
    if (!authUser) {
      setRedirectCountdown(3);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setRedirectCountdown(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!form.request_date) {
      return;
    }

    setCreating(true);

    try {
      await axios.post(
        "/api/request/createRequest",
        {
          ...form,
        },
        { withCredentials: true },
      );

      setForm({
        source: "",
        destination: "",
        request_date: "",
        start_time: "",
        end_time: "",
        note: "",
      });

      setIsModalOpen(false);
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Could not create request");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/request/deleteRequest/${id}`, {
        withCredentials: true,
      });

      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || "Could not delete request");
    }
  };

  const handleRunMatch = async () => {
    setMatching(true);
    setError(null);

    try {
      await axios.post(
        "/api/request/runMatch",
        {},
        { withCredentials: true },
      );

      await fetchRequests();
    } catch (err) {
      setError(err.response?.data?.error || "Could not run matching");
    } finally {
      setMatching(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F14] text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
      </div>
    );
  }

  const activeCount = requests.filter((r) => r.status === "active").length;
  const totalMatches = requests.reduce(
    (acc, r) => acc + (r.matches?.length || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-[#0B0F14] text-white md:flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        {authUser && (
          <Navbar
            onOpenSidebar={() => setSidebarOpen(true)}
            user={authUser}
          />
        )}

        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-5xl space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-xl font-bold text-white md:text-2xl">
                  My Requests
                </h1>
                <p className="text-sm text-gray-400">
                  Post a trip / exchange request and see matching messages
                  and posts.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRunMatch}
                disabled={matching || !authUser}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111822] px-4 py-2 text-sm text-gray-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {matching ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Matching...
                  </>
                ) : (
                  <>
                    <RefreshCw size={16} />
                    Find matches now
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatChip icon={Tag} label="Total requests" value={requests.length} />
              <StatChip icon={Calendar} label="Active" value={activeCount} />
              <StatChip icon={MessageCircle} label="Matches" value={totalMatches} />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </div>
            )}

            {!authUser && (
              <div className="rounded-2xl border border-white/5 bg-[#111822] p-10 text-center shadow-lg">
                <LogIn size={32} className="mx-auto text-gray-600" />
                <p className="mt-3 text-sm font-medium text-white">
                  Sign in to create requests
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Only logged-in users can post and view their requests.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/signin")}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-black transition hover:bg-cyan-400"
                >
                  Go to Sign In
                </button>
              </div>
            )}

            {authUser && loading && requests.length === 0 && (
              <div className="rounded-2xl border border-white/5 bg-[#111822] p-12 text-center shadow-lg">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-400" />
                <p className="mt-4 text-sm text-gray-400">Loading requests...</p>
              </div>
            )}

            {authUser && !loading && requests.length === 0 && (
              <div className="rounded-2xl border border-white/5 bg-[#111822] p-12 text-center shadow-lg">
                <Inbox size={32} className="mx-auto text-gray-600" />
                <p className="mt-3 text-sm font-medium text-white">
                  No requests yet
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Create your first trip / exchange request.
                </p>
              </div>
            )}

            {authUser && requests.length > 0 && (
              <div className="space-y-4">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-slate-800/80 bg-[#0a0f16] p-5 shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-medium capitalize ${
                              req.status === "active"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                : "border-gray-500/30 bg-gray-500/10 text-gray-400"
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar size={14} className="text-slate-500" />
                            {formatDate(req.request_date)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={14} className="text-slate-500" />
                            {timeWindow(req.start_time, req.end_time)}
                          </span>
                          {(req.source || req.destination) && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={14} className="text-slate-500" />
                              {req.source || "—"} → {req.destination || "—"}
                            </span>
                          )}
                        </div>

                        {req.note && (
                          <p className="mt-2 whitespace-pre-line break-words text-sm text-slate-400">
                            {req.note}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(req.id)}
                        aria-label="Delete request"
                        className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="mt-4 border-t border-slate-800/70 pt-3">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Matches ({req.matches?.length || 0})
                      </p>

                      {req.matches && req.matches.length > 0 ? (
                        <div className="space-y-2">
                          {req.matches.map((m) => {
                            const isMessage = m.source_type === "message";
                            const data = m.data || {};

                            return (
                              <div
                                key={m.id}
                                className="rounded-xl border border-slate-800/80 bg-[#070b11] p-3"
                              >
                                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                  {isMessage ? (
                                    <MessageCircle size={12} className="text-cyan-400" />
                                  ) : (
                                    <Notebook size={12} className="text-emerald-400" />
                                  )}
                                  {isMessage ? "WhatsApp message" : "Community post"}
                                </div>

                                <p className="whitespace-pre-line break-words text-sm text-slate-200">
                                  {data.messageText || data.content || "No content available."}
                                </p>

                                {isMessage && (data.source || data.destination) && (
                                  <p className="mt-1 text-xs text-slate-500">
                                    {data.source || "—"} → {data.destination || "—"}
                                  </p>
                                )}

                                <ContactActions
                                  data={data}
                                  compact
                                  emptyText={null}
                                  className="mt-2"
                                />
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500">
                          No matches yet. New matching messages and posts will
                          appear here.
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {authUser && (
        <button
          type="button"
          onClick={handleOpenModal}
          aria-label="Create request"
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500 text-white shadow-lg shadow-cyan-500/30 transition-transform duration-200 hover:scale-105 hover:bg-cyan-400 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/50"
        >
          <Plus size={28} />
        </button>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111822] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-semibold text-white">
                {authUser ? "Create Request" : "Authentication Required"}
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-lg p-1 text-gray-400 hover:bg-white/5 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="py-6">
              {authUser ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-300">
                        Source
                      </label>
                      <input
                        type="text"
                        name="source"
                        value={form.source}
                        onChange={handleChange}
                        placeholder="Surat"
                        className="w-full rounded-xl bg-[#1A2330] p-3 text-sm text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-300">
                        Destination
                      </label>
                      <input
                        type="text"
                        name="destination"
                        value={form.destination}
                        onChange={handleChange}
                        placeholder="Mumbai"
                        className="w-full rounded-xl bg-[#1A2330] p-3 text-sm text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-300">
                      Date
                    </label>
                    <input
                      type="date"
                      name="request_date"
                      value={form.request_date}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl bg-[#1A2330] p-3 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-300">
                        From time
                      </label>
                      <input
                        type="time"
                        name="start_time"
                        value={form.start_time}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-[#1A2330] p-3 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-300">
                        To time
                      </label>
                      <input
                        type="time"
                        name="end_time"
                        value={form.end_time}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-[#1A2330] p-3 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-300">
                      Note (optional)
                    </label>
                    <textarea
                      rows={2}
                      name="note"
                      value={form.note}
                      onChange={handleChange}
                      placeholder="e.g. going empty, return trip..."
                      className="w-full rounded-xl bg-[#1A2330] p-3 text-sm text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={creating || !form.request_date}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 text-sm font-semibold text-white transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creating ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Request"
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-400">
                    <LogIn size={24} />
                  </div>
                  <p className="text-sm text-gray-300">
                    You must be logged in to create a request.
                  </p>
                  <p className="text-xs text-amber-400">
                    Redirecting to Sign In in{" "}
                    <span className="font-bold text-white">
                      {redirectCountdown}
                    </span>{" "}
                    seconds...
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      navigate("/signin");
                    }}
                    className="mt-2 w-full rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-400"
                  >
                    Go to Sign In Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}