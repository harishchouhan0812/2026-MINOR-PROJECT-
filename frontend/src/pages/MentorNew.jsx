import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  Send,
  Sparkles,
  Brain,
  Lightbulb,
  TrendingUp,
  BookOpen,
  Target,
} from "lucide-react";
import api from "../services/api";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";

export default function MentorNew() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationStarted, setConversationStarted] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const suggestedQuestions = [
    { icon: TrendingUp, text: "Why is my performance declining in DBMS?", category: "Performance" },
    { icon: BookOpen, text: "Which topic should I focus on first?", category: "Planning" },
    { icon: Target, text: "How can I improve my practical skills?", category: "Skills" },
    { icon: Lightbulb, text: "Create a weekly study plan for me", category: "Strategy" },
  ];

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;

    const userMessage = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setConversationStarted(true);

    try {
      const res = await api.post("/mentor/chat", { message: text });
      const aiMessage = { 
        role: "assistant", 
        content: res.data.content || res.data.response || "I received your message but couldn't generate a response.",
        configured: res.data.configured 
      };
      
      // If not configured, show setup message
      if (res.data.configured === false) {
        aiMessage.error = false; // Not an error, just not configured
      }
      
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      const errorMessage = {
        role: "assistant",
        content: err.response?.data?.detail || "I'm having trouble connecting right now. Please try again.",
        error: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (question) => {
    sendMessage(question);
  };

  return (
    <motion.div
      className="flex h-[calc(100vh-8rem)] flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Hero Section - Only show when conversation hasn't started */}
      <AnimatePresence>
        {!conversationStarted && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="mb-6"
          >
            <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 via-white to-indigo-500/5 p-8 shadow-soft-lg">
              <div className="relative z-10">
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-white px-4 py-2 shadow-soft"
                >
                  <Brain className="h-5 w-5 text-indigo-600" />
                  <span className="text-sm font-semibold text-indigo-600">AI MENTOR</span>
                </motion.div>
                <h1 className="mb-3 font-display text-5xl font-bold leading-tight text-ink">
                  Your Personal AI Mentor
                </h1>
                <p className="max-w-2xl text-lg text-muted">
                  Get personalized guidance based on your academic data, detected insights, 
                  and learning goals. Ask anything about your performance and growth.
                </p>
              </div>
              <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
              <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Chat Container */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="mb-8 rounded-full bg-indigo-100 p-8"
              >
                <Sparkles className="h-16 w-16 text-indigo-600" />
              </motion.div>
              <h3 className="mb-3 font-display text-2xl font-bold text-ink">Start a conversation</h3>
              <p className="mb-8 max-w-md text-center text-muted">
                Ask me anything about your academic performance, learning strategies, or career preparation.
              </p>

              {/* Suggested Questions */}
              <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
                {suggestedQuestions.map((q, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                    whileHover={{ scale: 1.02, y: -4 }}
                    onClick={() => handleSuggestion(q.text)}
                    className="group flex items-start gap-4 rounded-2xl border border-line bg-canvas p-4 text-left transition-all hover:border-indigo-500/30 hover:bg-white hover:shadow-soft"
                  >
                    <div className="rounded-xl bg-indigo-100 p-3 transition-colors group-hover:bg-indigo-500 group-hover:text-white">
                      <q.icon className="h-5 w-5 text-indigo-600 group-hover:text-white" />
                    </div>
                    <div className="flex-1">
                      <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-indigo-600">
                        {q.category}
                      </span>
                      <p className="text-sm font-medium text-ink">{q.text}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((msg, i) => (
                <MessageBubble key={i} message={msg} index={i} />
              ))}
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-4"
                >
                  <div className="rounded-xl bg-indigo-500 p-3 text-white shadow-soft">
                    <Brain className="h-5 w-5" />
                  </div>
                  <div className="flex-1 rounded-2xl border border-line bg-canvas p-4">
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                        className="h-2 w-2 rounded-full bg-indigo-500"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                        className="h-2 w-2 rounded-full bg-indigo-500"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                        className="h-2 w-2 rounded-full bg-indigo-500"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-line bg-canvas p-6">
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
              placeholder="Ask your AI mentor anything..."
              disabled={loading}
              className="flex-1 rounded-xl border border-line bg-white px-6 py-4 text-ink transition-all focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
            />
            <motion.button
              type="submit"
              disabled={loading || !input.trim()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="rounded-xl bg-indigo-500 px-6 py-4 text-white shadow-soft transition-all hover:bg-indigo-600 hover:shadow-glow disabled:opacity-50 disabled:hover:scale-100"
            >
              <Send className="h-5 w-5" />
            </motion.button>
          </form>
          <p className="mt-3 text-center text-xs text-muted">
            AI responses are based on your academic data and may not always be accurate.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function MessageBubble({ message, index }) {
  const isUser = message.role === "user";
  const isError = message.error;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`flex items-start gap-4 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div
        className={`rounded-xl p-3 shadow-soft ${
          isUser ? "bg-accent text-white" : isError ? "bg-red-500 text-white" : "bg-indigo-500 text-white"
        }`}
      >
        {isUser ? (
          <MessageCircle className="h-5 w-5" />
        ) : (
          <Brain className="h-5 w-5" />
        )}
      </div>
      <div
        className={`flex-1 rounded-2xl border p-4 ${
          isUser
            ? "border-accent/20 bg-gradient-to-br from-accent/10 to-accent/5"
            : isError
            ? "border-red-500/20 bg-gradient-to-br from-red-500/10 to-red-500/5"
            : "border-line bg-canvas"
        }`}
      >
        <p className="whitespace-pre-wrap leading-relaxed text-ink">{message.content}</p>
      </div>
    </motion.div>
  );
}
