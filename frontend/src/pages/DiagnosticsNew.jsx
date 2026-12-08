import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Brain, BookOpen, Target, Award, TrendingUp, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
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
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/diagnostics/subjects"), api.get("/diagnostics/results")])
      .then(([subjRes, histRes]) => {
        setSubjects(subjRes.data);
        setHistory(histRes.data);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load diagnostics"))
      .finally(() => setLoading(false));
  }, []);

  const selectSubject = (subject) => {
    setError("");
    setSelectedSubject(subject);
    api
      .get("/diagnostics/topics", { params: { subject_id: subject.id } })
      .then((res) => setTopics(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load topics"));
  };

  const startQuiz = (topicId = null) => {
    if (!selectedSubject) return;
    setError("");
    api
      .post("/diagnostics/start", { subject_id: selectedSubject.id, topic_id: topicId })
      .then((res) => {
        setQuiz(res.data);
        setAnswers({});
        setResults(null);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to start quiz"));
  };

  const submitQuiz = () => {
    if (!quiz) return;
    setError("");
    api
      .post("/diagnostics/submit", {
        attempt_id: quiz.attempt_id,
        answers,
      })
      .then((res) => {
        setResults(res.data);
        return api.get("/diagnostics/results").then((h) => setHistory(h.data));
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to submit quiz"));
  };

  const reset = () => {
    setQuiz(null);
    setResults(null);
    setAnswers({});
    setSelectedSubject(null);
    setTopics([]);
    setError("");
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-44" />
        <LoadingSkeleton className="h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && <ErrorState message={error} />}

      {results ? (
        <ResultsView results={results} onReset={reset} />
      ) : quiz ? (
        <QuizView
          quiz={quiz}
          answers={answers}
          setAnswers={setAnswers}
          onSubmit={submitQuiz}
          onBack={() => setQuiz(null)}
        />
      ) : selectedSubject ? (
        <TopicSelection
          subject={selectedSubject}
          topics={topics}
          onSelect={startQuiz}
          onBack={() => {
            setSelectedSubject(null);
            setTopics([]);
          }}
        />
      ) : (
        <SubjectSelection subjects={subjects} history={history} onSelect={selectSubject} />
      )}
    </div>
  );
}

function SubjectSelection({ subjects, history, onSelect }) {
  return (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <section className="glass-panel relative overflow-hidden p-7 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-1.5">
            <Brain className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              Diagnostic Assessments
            </span>
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Test Your Knowledge
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">
            Take calibrated topic quizzes to uncover conceptual gaps. Scores feed directly into your Grey Areas and Growth timeline.
          </p>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {subjects.map((subject, i) => (
          <motion.button
            key={subject.id}
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ y: -4 }}
            onClick={() => onSelect(subject)}
            className="card group p-6 text-left transition-all hover:border-accent/40 hover:shadow-soft-lg"
          >
            <div className="mb-4 inline-flex rounded-xl bg-accent/10 p-3.5 text-accent transition-colors group-hover:bg-accent group-hover:text-white dark:text-teal-300">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">{subject.name}</h3>
            <p className="mt-1 font-mono text-xs text-muted">
              {subject.code ? `${subject.code} · ` : ""}Semester {subject.semester}
            </p>
          </motion.button>
        ))}
      </div>

      {subjects.length === 0 && (
        <EmptyState
          icon={BookOpen}
          title="No subjects available"
          description="Diagnostic quizzes will appear once subjects and question banks are configured."
        />
      )}

      {history.length > 0 && (
        <section className="card p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-ink">Recent Attempts</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((item) => (
              <div key={item.id} className="rounded-xl border border-line bg-canvas/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted">Attempt #{item.id}</span>
                  <span className="font-display text-lg font-bold tabular-nums text-accent dark:text-teal-300">
                    {item.score_percent}%
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {item.submitted_at ? new Date(item.submitted_at).toLocaleDateString() : "Completed"}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}

function TopicSelection({ subject, topics, onSelect, onBack }) {
  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-muted hover:text-ink"
        >
          ← Back to Subjects
        </button>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-accent-dark"
        >
          Start Full Subject Quiz
        </button>
      </div>

      <div>
        <h2 className="font-display text-2xl font-bold text-ink">{subject.name}</h2>
        <p className="text-sm text-muted">Choose a specific topic or launch a full subject diagnostic.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {topics.map((topic) => (
          <motion.button
            key={topic.id}
            type="button"
            whileHover={{ y: -3 }}
            onClick={() => onSelect(topic.id)}
            className="card p-6 text-left transition-all hover:border-accent/40 hover:shadow-soft-lg"
          >
            <div className="mb-2.5 flex items-center gap-2">
              <Target className="h-4 w-4 text-accent dark:text-teal-400" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent dark:text-teal-400">
                Topic
              </span>
            </div>
            <h4 className="font-display text-base font-bold text-ink">{topic.name}</h4>
          </motion.button>
        ))}
      </div>

      {topics.length === 0 && (
        <EmptyState
          icon={Target}
          title="No topics configured"
          description="No diagnostic topics are mapped for this subject yet."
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
  const optionEntries = Object.entries(question.options || {});

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {quiz.placeholder_notice && (
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-200">
          {quiz.placeholder_notice}
        </div>
      )}

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </h2>
            <p className="text-xs text-muted">{answeredCount} answered</p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-muted hover:text-ink"
          >
            Exit Quiz
          </button>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-canvas">
          <div
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="card p-6 sm:p-8">
        <div className="mb-6">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase text-cyan-700 dark:text-cyan-300">
            <Brain className="h-3.5 w-3.5" />
            {question.difficulty}
          </span>
          <h3 className="font-display text-xl font-bold leading-relaxed text-ink sm:text-2xl">{question.question}</h3>
        </div>

        <div className="space-y-3">
          {optionEntries.map(([key, label]) => {
            if (!label) return null;
            const isSelected = answers[question.id] === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setAnswers({ ...answers, [question.id]: key })}
                className={`flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-accent bg-accent/10 shadow-soft"
                    : "border-line bg-canvas/50 hover:border-accent/40 hover:bg-canvas"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                    isSelected ? "bg-accent text-white" : "border border-line bg-surface text-muted"
                  }`}
                >
                  {key}
                </span>
                <span className={`flex-1 text-sm ${isSelected ? "font-semibold text-ink" : "text-muted"}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex justify-between gap-4">
          <button
            type="button"
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold text-muted hover:text-ink disabled:opacity-40"
          >
            Previous
          </button>
          {isLastQuestion ? (
            <button
              type="button"
              onClick={onSubmit}
              disabled={answeredCount !== quiz.questions.length}
              className="rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-glow hover:bg-accent-dark disabled:opacity-40"
            >
              Submit Diagnostic
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1))}
              className="rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
            >
              Next Question
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ResultsView({ results, onReset }) {
  const percentage = Math.round(results.score_percent ?? 0);
  const incorrect = Math.max(0, (results.total || 0) - (results.correct || 0));

  const grade =
    percentage >= 90
      ? { label: "Excellent", bg: "bg-emerald-500", icon: Award }
      : percentage >= 75
      ? { label: "Strong", bg: "bg-blue-500", icon: TrendingUp }
      : percentage >= 60
      ? { label: "Developing", bg: "bg-amber-500", icon: AlertCircle }
      : { label: "Needs Focus", bg: "bg-red-500", icon: AlertCircle };

  const GradeIcon = grade.icon;

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="card p-8 text-center">
        <div className={`mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-2xl ${grade.bg} text-white shadow-soft-lg`}>
          <GradeIcon className="h-10 w-10" />
        </div>
        <h1 className="font-display text-5xl font-extrabold tabular-nums text-ink">{percentage}%</h1>
        <p className="mt-1 text-lg font-semibold text-muted">{grade.label}</p>

        <div className="mt-6 flex items-center justify-center gap-10">
          <div>
            <p className="font-display text-3xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {results.correct}
            </p>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Correct</p>
          </div>
          <div className="h-8 w-px bg-line" />
          <div>
            <p className="font-display text-3xl font-bold tabular-nums text-red-600 dark:text-red-400">{incorrect}</p>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Incorrect</p>
          </div>
        </div>

        {results.recommendation && (
          <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-accent/25 bg-accent/10 p-4 text-sm text-ink">
            {results.recommendation}
          </div>
        )}
      </div>

      {results.details && results.details.length > 0 && (
        <div className="card p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-ink">Question Breakdown</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {results.details.map((item, idx) => (
              <div
                key={item.question_id}
                className="flex items-center justify-between rounded-xl border border-line bg-canvas/70 px-4 py-3"
              >
                <span className="font-mono text-xs text-muted">Q{idx + 1}</span>
                {item.correct ? (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Correct
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    <XCircle className="h-4 w-4" /> Missed
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl bg-accent px-8 py-3 text-sm font-semibold text-white shadow-glow hover:bg-accent-dark"
        >
          Take Another Diagnostic
        </button>
      </div>
    </motion.div>
  );
}
