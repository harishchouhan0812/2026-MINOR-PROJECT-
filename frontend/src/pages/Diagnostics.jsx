import { useEffect, useState } from "react";
import api from "../services/api";
import { ErrorState, LoadingState } from "../components/ui.jsx";

export default function Diagnostics() {
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/diagnostics/subjects").then((res) => setSubjects(res.data));
    api.get("/diagnostics/results").then((res) => setHistory(res.data));
  }, []);

  useEffect(() => {
    if (!subjectId) return;
    api.get("/diagnostics/topics", { params: { subject_id: subjectId } }).then((res) => setTopics(res.data));
  }, [subjectId]);

  async function startQuiz() {
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/diagnostics/start", { subject_id: Number(subjectId), topic_id: topicId ? Number(topicId) : null });
      setQuiz(data);
      setAnswers({});
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to start diagnostic");
    }
  }

  async function submit() {
    const { data } = await api.post("/diagnostics/submit", { attempt_id: quiz.attempt_id, answers });
    setResult(data);
    setQuiz(null);
    const hist = await api.get("/diagnostics/results");
    setHistory(hist.data);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Diagnostic assessments</h1>
        <p className="mt-2 text-muted">Bundled questions are placeholders. They help demonstrate scoring and topic feedback, not a finished question bank.</p>
      </div>
      <section className="card p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <select className="rounded-xl border border-line px-3 py-2" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">Select subject</option>
            {subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select className="rounded-xl border border-line px-3 py-2" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            <option value="">All topics</option>
            {topics.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <button onClick={startQuiz} className="rounded-xl bg-accent px-4 py-2 text-white">Start quiz</button>
        </div>
        {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
      </section>
      {quiz ? (
        <section className="space-y-4">
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{quiz.placeholder_notice}</p>
          {quiz.questions.map((question) => (
            <article key={question.id} className="card p-5">
              <p className="font-medium">{question.question}</p>
              <div className="mt-3 grid gap-2">
                {Object.entries(question.options).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                    <input type="radio" name={`q-${question.id}`} onChange={() => setAnswers((current) => ({ ...current, [question.id]: key }))} />
                    <span>{key}. {label}</span>
                  </label>
                ))}
              </div>
            </article>
          ))}
          <button onClick={submit} className="rounded-xl bg-accent px-4 py-2 text-white">Submit answers</button>
        </section>
      ) : null}
      {result ? (
        <section className="card p-5">
          <h2 className="font-serif text-2xl">{result.score_percent}%</h2>
          <p className="mt-2 text-sm">{result.correct} of {result.total} correct.</p>
          <p className="mt-2 text-sm text-muted">{result.recommendation}</p>
        </section>
      ) : null}
      <section className="card p-5">
        <h2 className="text-sm font-medium">Previous attempts</h2>
        {history.length ? (
          <table className="mt-3 w-full text-left text-sm">
            <thead><tr className="text-muted"><th className="py-2">Attempt</th><th>Score</th><th>Submitted</th></tr></thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id} className="border-t border-line">
                  <td className="py-2">#{item.id}</td>
                  <td>{item.score_percent}%</td>
                  <td>{item.submitted_at ? new Date(item.submitted_at).toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="mt-2 text-sm text-muted">No submitted diagnostics yet.</p>}
      </section>
    </div>
  );
}
