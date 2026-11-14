import { useEffect, useState } from "react";
import api from "../services/api";

export default function Mentor() {
  const [status, setStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    api.get("/mentor/status").then((res) => setStatus(res.data));
    api.get("/mentor/history").then((res) => setHistory(res.data));
  }, []);

  async function send(event) {
    event.preventDefault();
    if (!message.trim()) return;
    setPending(true);
    const { data } = await api.post("/mentor/chat", { message });
    setHistory((current) => [
      ...current,
      { role: "user", content: message },
      { role: "assistant", content: data.content },
    ]);
    setMessage("");
    setPending(false);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="font-serif text-4xl">AI student mentor</h1>
        <p className="mt-2 text-muted">The mentor can only see verified academic context. It cannot browse other students or private faculty notes.</p>
      </div>
      {status && !status.configured ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          LLM_API_KEY is not set. Chat still records your question and returns a configuration message rather than fabricated academic advice.
        </div>
      ) : null}
      <section className="card min-h-[420px] p-5">
        <div className="space-y-3">
          {history.map((item, index) => (
            <div key={index} className={`rounded-2xl px-4 py-3 text-sm ${item.role === "user" ? "bg-accent-soft" : "bg-canvas"}`}>
              <p className="text-xs uppercase tracking-wide text-muted">{item.role}</p>
              <p className="mt-1 whitespace-pre-wrap">{item.content}</p>
            </div>
          ))}
        </div>
        <form onSubmit={send} className="mt-6 flex gap-2">
          <input className="flex-1 rounded-xl border border-line px-3 py-2" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ask about a verified insight" />
          <button disabled={pending} className="rounded-xl bg-accent px-4 py-2 text-white">{pending ? "Sending…" : "Send"}</button>
        </form>
      </section>
    </div>
  );
}
