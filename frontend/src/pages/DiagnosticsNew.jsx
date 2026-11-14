import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  BookOpen,
  Target,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton, EmptyState } from "../components/enhanced-ui.jsx";

export default function DiagnosticsNew() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [topics, setTopics] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/diagnostics/subjects")
      .then((res) => {
        setSubjects(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.detail || "Failed to load subjects");
        setLoading(false);
      });
  }, []);

  const selectSubject = (subjectId) => {
    setSelectedSubject(subjectId);
    api
      .get(`/diagnostics/subjects/${subjectId}/topics`)
      .then((res) => setTopics(res.data))
      .catch((err) => alert(err.response?.data?.detail || "Failed to load topics"));
  };

  const startQuiz = (topicId) => {
    api
      .post("/diagnostics/start", { topic_id: topicId })
      .then((res) => {
        setQuiz(res.data);
        setAnswers({});
        setResults(null);
      })
      .catch((err) => alert(err.response?.data?.detail || "Failed to start quiz"));
  };

  const submitQuiz = () => {
    const responses = quiz.questions.map((q) => ({
      question_id: q.id,
      selected_option: answers[q.id] || "",
    }));

    api
      .post("/diagnostics/submit", {
        attempt_id: quiz.attempt_id,
        responses,
      })
      .then((res) => setResults(res.data))
      .catch((err) => alert(err.response?.data?.detail || "Failed to submit quiz"));
  };

  const reset = () => {
    setQuiz(null);
    setResults(null);
    setAnswers({});
    setSelectedSubject(null);
    setTopics([]);
  };

  if (error) return <ErrorState message={error} />;
  if (loading) return (
    <div className="space-y-6">
      <LoadingSkeleton className="h-48" />
      <LoadingSkeleton className="h-96" />
    </div>
  );

  // Results view
  if (results) {
    return <ResultsView results={results} onReset={reset} />;
  }

  // Quiz view
  if (quiz) {
    return <QuizView quiz={quiz} answers={answers} setAnswers={setAnswers} onSubmit={submitQuiz} onBack={() => setQuiz(null)} />;
  }

  // Topic selection view
  if (selectedSubject) {
    return <TopicSelection topics={topics} onSelect={startQuiz} onBack={() => setSelectedSubject(null)} />;
  }

  // Subject selection view
  return <SubjectSelection subjects={subjects} onSelect={selectSubject} />;
}

function SubjectSelection({ subjects, onSelect }) {
  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative overflow-hidden rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-white to-cyan-500/5 p-8 shadow-soft-lg">
          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-white px-4 py-2 shadow-soft"
            >
              <Brain className="h-5 w-5 text-cyan-600" />
              <span className="text-sm font-semibold text-cyan-600">DIAGNOSTIC ASSESSMENTS</span>
            </motion.div>
            <h1 className="mb-3 font-display text-5xl font-bold leading-tight text-ink">
              Test Your Knowledge
            </h1>
            <p className="max-w-2xl text-lg text-muted">
              Take topic-specific quizzes to identify your strengths and areas for improvement. 
              Results feed directly into your intelligence dashboard.
            </p>
          </div>
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        </div>
      </motion.section>

      {/* Subject Cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {subjects.map((subject, i) => (
          <motion.button
            key={subject.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            whileHover={{ y: -8, scale: 1.02 }}
            onClick={() => onSelect(subject.id)}
            className="group rounded-2xl border border-line bg-white p-8 text-left shadow-soft transition-all hover:border-accent/30 hover:shadow-soft-lg"
          >
            <div className="mb-4 rounded-xl bg-accent/10 p-4 transition-colors group-hover:bg-accent group-hover:text-white">
              <BookOpen className="h-8 w-8 text-accent group-hover:text-white" />
            </div>
            <h3 className="mb-2 font-display text-xl font-bold text-ink">{subject.name}</h3>
            <p className="text-sm text-muted">
              {subject.code ? `${subject.code} • ` : ""}Click to select topics
            </p>
          </motion.button>
        ))}
      </div>

      {subjects.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="No subjects available"
          description="Diagnostic quizzes will become available once subjects and questions are configured."
        />
      )}
    </motion.div>
  );
}

function TopicSelection({ topics, onSelect, onBack }) {
  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-muted shadow-soft transition-all hover:bg-canvas"
        >
          ← Back to Subjects
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {topics.map((topic, i) => (
          <motion.button
            key={topic.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => onSelect(topic.id)}
            className="rounded-2xl border border-line bg-white p-6 text-left shadow-soft transition-all hover:border-accent/30 hover:shadow-soft-lg"
          >
            <div className="mb-3 flex items-center gap-2">
              <Target className="h-5 w-5 text-accent" />
              <span className="text-xs font-medium uppercase tracking-wider text-accent">Topic</span>
            </div>
            <h4 className="font-medium text-ink">{topic.name}</h4>
          </motion.button>
        ))}
      </div>

      {topics.length === 0 && (
        <EmptyState
          icon={Target}
          title="No topics available"
          description="No diagnostic questions are configured for this subject yet."
        />
      )}
    </motion.div>
  );
}

function QuizView({ quiz, answers, setAnswers, onSubmit, onBack }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const question = quiz.questions[currentQuestion];
  const isLastQuestion = currentQuestion === quiz.questions.length - 1;
  const answeredCount = Object.keys(answers).length;

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Progress Header */}
      <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Question {currentQuestion + 1} of {quiz.questions.length}</h2>
            <p className="text-sm text-muted">{answeredCount} answered</p>
          </div>
          <button
            onClick={onBack}
            className="rounded-xl border border-line px-4 py-2 text-sm font-medium text-muted transition-all hover:bg-canvas"
          >
            Exit Quiz
          </button>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-canvas">
          <motion.div
            className="h-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <motion.div
        key={currentQuestion}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="rounded-3xl border border-line bg-white p-8 shadow-soft"
      >
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-cyan-100 px-3 py-1">
            <Brain className="h-4 w-4 text-cyan-600" />
            <span className="text-xs font-medium uppercase text-cyan-600">{question.difficulty}</span>
          </div>
          <h3 className="font-display text-2xl font-bold leading-relaxed text-ink">{question.question_text}</h3>
        </div>

        <div className="space-y-3">
          {["option_a", "option_b", "option_c", "option_d"].map((opt) => {
            if (!question[opt]) return null;
            const isSelected = answers[question.id] === opt;

            return (
              <motion.button
                key={opt}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => setAnswers({ ...answers, [question.id]: opt })}
                className={`w-full rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-accent bg-accent/10 shadow-soft"
                    : "border-line bg-white hover:border-accent/30 hover:bg-accent/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      isSelected ? "border-accent bg-accent" : "border-line"
                    }`}
                  >
                    {isSelected && <div className="h-3 w-3 rounded-full bg-white" />}
                  </div>
                  <span className={`flex-1 ${isSelected ? "font-medium text-ink" : "text-muted"}`}>
                    {question[opt]}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex justify-between">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="rounded-xl border border-line px-6 py-3 font-medium text-muted transition-all hover:bg-canvas disabled:opacity-50"
          >
            Previous
          </button>
          {isLastQuestion ? (
            <button
              onClick={onSubmit}
              disabled={answeredCount !== quiz.questions.length}
              className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-soft transition-all hover:bg-accent-dark hover:shadow-glow disabled:opacity-50"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={() => setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1))}
              className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-soft transition-all hover:bg-accent-dark"
            >
              Next Question
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function ResultsView({ results, onReset }) {
  const percentage = results.total_questions > 0 
    ? Math.round((results.correct_count / results.total_questions) * 100)
    : 0;

  const getGrade = (pct) => {
    if (pct >= 90) return { label: "Excellent", color: "emerald", bgClass: "bg-emerald-500", borderClass: "border-emerald-500/20", gradientClass: "from-emerald-500/10 to-emerald-500/5", icon: Award };
    if (pct >= 75) return { label: "Good", color: "blue", bgClass: "bg-blue-500", borderClass: "border-blue-500/20", gradientClass: "from-blue-500/10 to-blue-500/5", icon: TrendingUp };
    if (pct >= 60) return { label: "Fair", color: "amber", bgClass: "bg-amber-500", borderClass: "border-amber-500/20", gradientClass: "from-amber-500/10 to-amber-500/5", icon: AlertCircle };
    return { label: "Needs Work", color: "red", bgClass: "bg-red-500", borderClass: "border-red-500/20", gradientClass: "from-red-500/10 to-red-500/5", icon: AlertCircle };
  };

  const grade = getGrade(percentage);
  const GradeIcon = grade.icon;

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Results Card */}
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className={`relative overflow-hidden rounded-3xl border ${grade.borderClass} bg-gradient-to-br ${grade.gradientClass} via-white p-8 shadow-soft-lg`}
      >
        <div className="relative z-10 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className={`mx-auto mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full ${grade.bgClass} text-white shadow-glow`}
          >
            <GradeIcon className="h-12 w-12" />
          </motion.div>
          <h1 className="mb-2 font-display text-5xl font-bold text-ink">{percentage}%</h1>
          <p className="mb-6 text-2xl font-semibold text-muted">{grade.label}</p>
          <div className="flex items-center justify-center gap-8">
            <div>
              <p className="text-3xl font-bold text-ink">{results.correct_count}</p>
              <p className="text-sm text-muted">Correct</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-ink">{results.total_questions - results.correct_count}</p>
              <p className="text-sm text-muted">Incorrect</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Topic Breakdown */}
      {results.topic_scores && results.topic_scores.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-3xl border border-line bg-white p-8 shadow-soft"
        >
          <h2 className="mb-6 font-display text-2xl font-bold text-ink">Topic Performance</h2>
          <div className="space-y-4">
            {results.topic_scores.map((topic, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="rounded-xl border border-line bg-canvas p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium text-ink">{topic.topic}</span>
                  <span className="text-sm text-muted">{topic.score}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white">
                  <motion.div
                    className="h-full bg-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${topic.score}%` }}
                    transition={{ duration: 0.8, delay: 0.5 + i * 0.1 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <div className="flex justify-center gap-4">
        <button
          onClick={onReset}
          className="rounded-xl bg-accent px-8 py-4 font-medium text-white shadow-soft transition-all hover:bg-accent-dark hover:shadow-glow"
        >
          Take Another Quiz
        </button>
      </div>
    </motion.div>
  );
}
