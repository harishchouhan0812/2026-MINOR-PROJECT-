import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen,
  Brain,
  CheckCircle2,
  KeyRound,
  Lightbulb,
  MessageCircle,
  Send,
  Settings2,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Wifi,
  X,
} from "lucide-react";
import api from "../services/api";
import Spatial3D from "../components/Spatial3D.jsx";

function FormattedText({ text }) {
  const lines = String(text || "").split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed text-ink">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line.startsWith("### ") || line.startsWith("## ")) {
          return (
            <h4 key={idx} className="pt-1 font-display text-base font-bold text-ink">
              {line.replace(/^#+\s*/, "")}
            </h4>
          );
        }
        const renderInline = (str) => {
          const parts = str.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
          return parts.map((p, i) => {
            if (p.startsWith("**") && p.endsWith("**")) {
              return <strong key={i} className="font-semibold text-ink">{p.slice(2, -2)}</strong>;
            }
            if (p.startsWith("`") && p.endsWith("`")) {
              return (
                <code key={i} className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-accent dark:text-teal-300">
                  {p.slice(1, -1)}
                </code>
              );
            }
            return p;
          });
        };
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{renderInline(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

export default function MentorNew() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Configuration modal states
  const [showConfig, setShowConfig] = useState(false);
  const [status, setStatus] = useState({});
  const [notice, setNotice] = useState("");
  
  // Form states for API config
  const [formProvider, setFormProvider] = useState("local");
  const [formModel, setFormModel] = useState("");
  const [formApiKey, setFormApiKey] = useState("");
  const [formPersona, setFormPersona] = useState("career_strategist");
  
  // Saving state
  const [savingCfg, setSavingCfg] = useState(false);

  const messagesEndRef = useRef(null);

  // Load initial configuration
  const loadInitial = async () => {
    try {
      const { data } = await api.get("/mentor/config");
      setStatus(data.status || {});
      setFormProvider(data.status?.provider || "local");
      setFormModel(data.status?.model || "");
      setFormPersona(data.config?.persona || "career_strategist");
    } catch {
      // Use defaults
    }
  };

  useEffect(() => {
    loadInitial();
    // Load chat history
    api.get("/mentor/history").then((res) => setMessages(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const suggestedQuestions = [
    { icon: TrendingUp, text: "Which subject needs my highest priority right now?", category: "Performance" },
    { icon: BookOpen, text: "Which topic should I focus on first?", category: "Planning" },
    { icon: Target, text: "How can I close my theory vs practical gap?", category: "Skills" },
    { icon: Lightbulb, text: "Create a 7-day focused study plan for me", category: "Strategy" },
  ];

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingCfg(true);
    setError("");
    try {
      const payload = {
        provider: formProvider,
        model_name: formModel,
        api_key: formApiKey || null,
        persona: formPersona,
      };
      
      // Set base URL based on provider
      if (formProvider === "openai") {
        payload.base_url = "https://api.openai.com/v1";
      } else if (formProvider === "groq") {
        payload.base_url = "https://api.groq.com/openai/v1";
      } else if (formProvider === "gemini") {
        payload.base_url = "https://generativelanguage.googleapis.com/v1beta";
      } else if (formProvider === "anthropic") {
        payload.base_url = "https://api.anthropic.com/v1";
      }
      
      const { data } = await api.put("/mentor/config", payload);
      setStatus(data.status || {});
      setFormApiKey("");
      setShowConfig(false);
      setNotice(`✓ Settings saved! Using ${formProvider === "local" ? "built-in engine" : formProvider}`);
      loadInitial();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to save configuration");
    } finally {
      setSavingCfg(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await api.delete("/mentor/history");
      setMessages([]);
      setNotice("Conversation history cleared.");
    } catch {
      // ignore
    }
  };

  const handleSaveAsGoal = async (content) => {
    try {
      const { data } = await api.post("/mentor/convert-goal", {
        title: "AI Mentor Action Sprint",
        advice_content: content,
      });
      setNotice(`Created "${data.title}" with ${data.tasks_count} tasks in your Planner!`);
    } catch (err) {
      setNotice(err.response?.data?.detail || "Unable to save goal.");
    }
  };

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;

    const userMessage = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setNotice("");

    try {
      const res = await api.post("/mentor/chat", { message: userMessage.content });
      const aiMessage = {
        role: "assistant",
        content: res.data.content || "No response returned.",
        warning: res.data.warning,
        mode: res.data.mode,
        error: Boolean(res.data.error),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: err.response?.data?.detail || "Unable to reach mentor service right now.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div className="flex h-[calc(100vh-8.5rem)] flex-col gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-3 shadow-card">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-ink">Personal AI Mentor</p>
            <p className="font-mono text-[11px] text-muted">
              {status?.mode === "personal_api"
                ? `Personal API · ${status.provider} (${status.model})`
                : status?.mode === "system_api"
                ? `Campus LLM · ${status.model}`
                : "Built-in Context Engine (Ready · Add Personal Key Anytime)"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-muted hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear Chat
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowConfig(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-soft hover:bg-indigo-500"
          >
            <KeyRound className="h-3.5 w-3.5" />
            {status?.provider && status.provider !== "local" ? "Change API" : "Configure API"}
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <span>{notice}</span>
          <Link to="/app/planner" className="font-bold underline">
            Open Planner →
          </Link>
        </div>
      )}

      {messages.length === 0 && (
        <section className="glass-panel relative overflow-hidden p-6">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  BYO-API + Context Grounded
                </span>
              </div>
              <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                Your Personal Academic Strategist
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-muted">
                Grounded strictly in your verified marks, grey areas, and career goal. Works immediately out-of-the-box, or connect your OpenAI, Gemini, Groq, or OpenRouter key.
              </p>
            </div>
            <div className="hidden h-28 w-28 shrink-0 sm:block">
              <Spatial3D variant="neural" accentColor="#6366f1" secondaryColor="#14b8a6" className="h-full w-full" />
            </div>
          </div>
        </section>
      )}

      {/* Chat Area */}
      <div className="card flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center">
              <h3 className="font-display text-lg font-bold text-ink">Choose a prompt or ask anything</h3>
              <p className="mb-6 mt-1 max-w-md text-center text-xs text-muted">
                Every recommendation can be converted into a structured Planner goal in one click.
              </p>
              <div className="grid w-full max-w-3xl gap-3 md:grid-cols-2">
                {suggestedQuestions.map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => sendMessage(q.text)}
                    className="group flex items-start gap-3.5 rounded-2xl border border-line bg-canvas/70 p-4 text-left transition-all hover:border-indigo-500/40 hover:bg-canvas"
                  >
                    <div className="rounded-xl bg-indigo-500/15 p-2.5 text-indigo-600 dark:text-indigo-400">
                      <q.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {q.category}
                      </span>
                      <p className="mt-0.5 text-sm font-medium text-ink">{q.text}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((msg, i) => (
                <MessageBubble key={msg.id || i} message={msg} onSaveGoal={handleSaveAsGoal} />
              ))}
              {loading && (
                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl bg-indigo-500 p-2.5 text-white">
                    <Brain className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl border border-line bg-canvas px-4 py-3 text-xs text-muted">
                    Synthesizing academic context…
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="border-t border-line bg-canvas/60 p-4 sm:p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your personal AI mentor anything..."
              disabled={loading}
              className="flex-1 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink focus:border-indigo-500 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-white shadow-soft transition-colors hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Personal Mentor API Configuration Modal */}
      {showConfig && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setShowConfig(false)}
        >
          <form
            onSubmit={handleSaveConfig}
            onClick={(e) => e.stopPropagation()}
            className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-soft-lg"
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Settings2 className="h-5 w-5 text-indigo-500" />
                <h3 className="font-display text-lg font-bold text-ink">Personal Mentor API Settings</h3>
              </div>
              <button type="button" onClick={() => setShowConfig(false)} className="text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                AI Provider
                <select
                  value={formProvider}
                  onChange={(e) => setFormProvider(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-indigo-500 focus:outline-none"
                >
                  <option value="local">Built-in Engine (No API Key)</option>
                  <option value="openai">OpenAI (GPT)</option>
                  <option value="groq">Groq</option>
                  <option value="gemini">Google Gemini</option>
                  <option value="anthropic">Anthropic (Claude)</option>
                </select>
              </label>

              {formProvider !== "local" && (
                <>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    API Key
                    <input
                      type="password"
                      value={formApiKey}
                      onChange={(e) => setFormApiKey(e.target.value)}
                      placeholder="Paste your API key here"
                      className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-mono text-xs text-ink focus:border-indigo-500 focus:outline-none"
                    />
                  </label>

                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Model Name
                    <input
                      type="text"
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      placeholder={
                        formProvider === "openai" ? "gpt-4" :
                        formProvider === "groq" ? "mixtral-8x7b-32768" :
                        formProvider === "gemini" ? "gemini-pro" :
                        formProvider === "anthropic" ? "claude-3-sonnet-20240229" :
                        "model-name"
                      }
                      className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 font-mono text-xs text-ink focus:border-indigo-500 focus:outline-none"
                    />
                  </label>
                </>
              )}

              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Mentor Coaching Style
                <select
                  value={formPersona}
                  onChange={(e) => setFormPersona(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-indigo-500 focus:outline-none"
                >
                  <option value="career_strategist">Career Strategist</option>
                  <option value="exam_coach">Exam Coach</option>
                  <option value="socratic_tutor">Socratic Tutor</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={savingCfg}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-soft hover:bg-indigo-500 disabled:opacity-50"
              >
                {savingCfg ? "Saving…" : "Save Settings"}
              </button>
            </div>
          </form>
        </div>
      )}
    </motion.div>
  );
}

function MessageBubble({ message, onSaveGoal }) {
  const isUser = message.role === "user";
  const isError = message.error;

  return (
    <div className={`flex items-start gap-3.5 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`rounded-xl p-2.5 text-white shadow-soft ${
          isUser ? "bg-accent" : isError ? "bg-red-500" : "bg-indigo-600"
        }`}
      >
        {isUser ? <MessageCircle className="h-4 w-4" /> : <Brain className="h-4 w-4" />}
      </div>
      <div className={`max-w-[84%] space-y-2`}>
        <div
          className={`rounded-2xl border p-4 ${
            isUser
              ? "border-accent/25 bg-accent/10"
              : isError
              ? "border-red-500/25 bg-red-500/10"
              : "border-line bg-canvas/85"
          }`}
        >
          {message.warning && (
            <p className="mb-2 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              {message.warning}
            </p>
          )}
          {isUser ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{message.content}</p>
          ) : (
            <FormattedText text={message.content} />
          )}
        </div>
        {!isUser && !isError && (
          <button
            type="button"
            onClick={() => onSaveGoal(message.content)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <CheckCircle2 className="h-3 w-3" /> Save as Study Goal
          </button>
        )}
      </div>
    </div>
  );
}
