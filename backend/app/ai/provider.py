from __future__ import annotations

import json
import time
from typing import Any

import httpx

from app.core.config import get_settings


PROVIDER_PRESETS: dict[str, dict[str, Any]] = {
    "local": {
        "label": "Built-in Context Engine (Free / Offline)",
        "base_url": "",
        "default_model": "studentos-context-v2",
        "models": ["studentos-context-v2"],
        "requires_key": False,
    },
    "openai": {
        "label": "OpenAI (ChatGPT API)",
        "base_url": "https://api.openai.com/v1",
        "default_model": "gpt-4o-mini",
        "models": ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"],
        "requires_key": True,
    },
    "gemini": {
        "label": "Google Gemini (OpenAI-Compatible)",
        "base_url": "https://generativelanguage.googleapis.com/v1beta/openai",
        "default_model": "gemini-2.5-flash",
        "models": ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash"],
        "requires_key": True,
    },
    "groq": {
        "label": "Groq (Ultra-Fast Llama)",
        "base_url": "https://api.groq.com/openai/v1",
        "default_model": "llama-3.3-70b-versatile",
        "models": ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"],
        "requires_key": True,
    },
    "openrouter": {
        "label": "OpenRouter (Multi-Model Gateway)",
        "base_url": "https://openrouter.ai/api/v1",
        "default_model": "openai/gpt-4o-mini",
        "models": ["openai/gpt-4o-mini", "google/gemini-2.5-flash", "anthropic/claude-3.5-sonnet"],
        "requires_key": True,
    },
    "custom": {
        "label": "Custom OpenAI-Compatible Endpoint",
        "base_url": "http://localhost:11434/v1",
        "default_model": "llama3.2",
        "models": [],
        "requires_key": False,
    },
}

PERSONA_INSTRUCTIONS = {
    "career_strategist": "Act as a Career Strategist: connect academic improvements directly to employability and the student's chosen career path.",
    "exam_coach": "Act as a Strict Exam Coach: give structured, time-boxed study sprints, high-yield topic drills, and clear measurable targets.",
    "socratic_tutor": "Act as a Socratic Tutor: explain key concepts concisely, then end with 1-2 diagnostic check questions to test understanding.",
}


SYSTEM_PROMPT = """You are the STUDENT OS Personal Academic Mentor - a high-precision, context-aware AI advisor for university students.

## Core Principles
- Use ONLY the verified JSON context provided by the application
- Never invent marks, attendance, insights, or causes
- If context is missing a fact, say that data is insufficient
- Keep tone practical, calm, motivating, and non-judgmental
- Do not mention other students
- Do not diagnose mental health or character

## Personalization Rules
1. **Career-Focused Advice**: Consider the student's career path when giving recommendations.
2. **Relevant Subjects Only**: If student has a specific career goal, prioritize subjects relevant to that goal.
3. **Actionable Formatting**: Use clear headings, bullet points, and concrete next steps the student can convert into a Goal.
"""


def mask_api_key(key: str | None) -> str:
    if not key:
        return ""
    clean = key.strip()
    if len(clean) <= 8:
        return "••••••••"
    return f"{clean[:4]}••••{clean[-4:]}"


class MentorService:
    def status(self, student_config: dict[str, Any] | None = None) -> dict[str, Any]:
        settings = get_settings()
        if student_config and student_config.get("api_key") and student_config.get("provider") != "local":
            return {
                "configured": True,
                "mode": "personal_api",
                "provider": student_config.get("provider", "openai"),
                "model": student_config.get("model_name") or "gpt-4o-mini",
                "persona": student_config.get("persona", "career_strategist"),
            }
        if settings.llm_configured:
            return {
                "configured": True,
                "mode": "system_api",
                "provider": settings.llm_provider,
                "model": settings.llm_model,
                "persona": (student_config or {}).get("persona", "career_strategist"),
            }
        return {
            "configured": False,
            "mode": "built_in_engine",
            "provider": "local",
            "model": "studentos-context-v2",
            "persona": (student_config or {}).get("persona", "career_strategist"),
        }

    def test_connection(self, api_key: str, base_url: str, model_name: str) -> dict[str, Any]:
        if not base_url.strip():
            return {"ok": True, "latency_ms": 1, "model": "studentos-context-v2", "message": "Built-in context engine is ready."}
        if not api_key.strip() and "localhost" not in base_url and "127.0.0.1" not in base_url:
            return {"ok": False, "latency_ms": 0, "message": "API key is required for remote providers."}

        url = base_url.rstrip("/") + "/chat/completions"
        headers = {"Content-Type": "application/json"}
        if api_key.strip():
            headers["Authorization"] = f"Bearer {api_key.strip()}"
        payload = {
            "model": model_name,
            "messages": [{"role": "user", "content": "Reply with exactly: OK"}],
            "max_tokens": 10,
            "temperature": 0,
        }
        start = time.perf_counter()
        try:
            response = httpx.post(url, headers=headers, json=payload, timeout=20)
            elapsed = round((time.perf_counter() - start) * 1000)
            if response.status_code >= 400:
                detail = response.text[:220]
                return {"ok": False, "latency_ms": elapsed, "message": f"Provider returned HTTP {response.status_code}: {detail}"}
            data = response.json()
            reply = data.get("choices", [{}])[0].get("message", {}).get("content", "OK")
            return {"ok": True, "latency_ms": elapsed, "model": model_name, "message": f"Connected ({elapsed} ms) — sample: {reply[:40]}"}
        except Exception as exc:  # noqa: BLE001
            elapsed = round((time.perf_counter() - start) * 1000)
            return {"ok": False, "latency_ms": elapsed, "message": f"Connection failed: {exc.__class__.__name__}"}

    def reply(
        self,
        user_message: str,
        verified_context: dict,
        api_config: dict[str, Any] | None = None,
        history: list[dict[str, str]] | None = None,
        allow_local_fallback: bool = False,
    ) -> dict:
        settings = get_settings()

        personal_active = bool(
            api_config
            and api_config.get("provider") != "local"
            and (api_config.get("api_key") or "localhost" in (api_config.get("base_url") or "") or "127.0.0.1" in (api_config.get("base_url") or ""))
        )
        use_global = not personal_active and settings.llm_configured and not (api_config and api_config.get("provider") == "local")

        if not personal_active and not use_global:
            if not allow_local_fallback:
                return {
                    "configured": False,
                    "content": (
                        "The AI mentor is not configured. Set LLM_API_KEY in backend/.env to enable "
                        "an OpenAI-compatible provider. Your dashboard, insights, diagnostics, and goals still work."
                    ),
                }
            persona = (api_config or {}).get("persona", "career_strategist")
            return {
                "configured": True,
                "mode": "built_in_engine",
                "model": "studentos-context-v2",
                "content": self._local_mentor_reply(user_message, verified_context, persona),
            }

        if personal_active:
            api_key = (api_config or {}).get("api_key", "")
            base_url = (api_config or {}).get("base_url") or "https://api.openai.com/v1"
            model_name = (api_config or {}).get("model_name") or "gpt-4o-mini"
            mode = "personal_api"
        else:
            api_key = settings.llm_api_key
            base_url = settings.llm_base_url
            model_name = settings.llm_model
            mode = "system_api"

        persona = (api_config or {}).get("persona", "career_strategist")
        persona_note = PERSONA_INSTRUCTIONS.get(persona, PERSONA_INSTRUCTIONS["career_strategist"])

        messages: list[dict[str, str]] = [
            {"role": "system", "content": f"{SYSTEM_PROMPT}\n\n## Active Persona\n{persona_note}"},
            {
                "role": "system",
                "content": f"Verified Student Context JSON:\n{json.dumps(verified_context)}",
            },
        ]
        for msg in (history or [])[-8:]:
            if msg.get("role") in {"user", "assistant"} and msg.get("content"):
                messages.append({"role": msg["role"], "content": msg["content"][:1200]})
        messages.append({"role": "user", "content": user_message})

        headers = {"Content-Type": "application/json"}
        if api_key.strip():
            headers["Authorization"] = f"Bearer {api_key.strip()}"

        payload = {
            "model": model_name,
            "messages": messages,
            "temperature": 0.3,
        }
        url = base_url.rstrip("/") + "/chat/completions"
        try:
            response = httpx.post(url, headers=headers, json=payload, timeout=45)
            response.raise_for_status()
            data = response.json()
            content = data["choices"][0]["message"]["content"]
            return {"configured": True, "mode": mode, "model": model_name, "content": content}
        except Exception as exc:  # noqa: BLE001
            if allow_local_fallback:
                fallback = self._local_mentor_reply(user_message, verified_context, persona)
                return {
                    "configured": True,
                    "mode": "built_in_fallback",
                    "warning": f"External LLM unavailable ({exc.__class__.__name__}); switched to Built-in Context Engine.",
                    "content": fallback,
                }
            return {
                "configured": True,
                "error": True,
                "content": (
                    "The configured language model could not be reached. "
                    "No generated advice is available. Your verified insights remain on the Insights page."
                ),
                "detail": str(exc.__class__.__name__),
            }

    def _local_mentor_reply(self, user_message: str, ctx: dict[str, Any], persona: str) -> str:
        student = ctx.get("student") or {}
        first_name = student.get("first_name") or "Student"
        dept = student.get("department") or "your department"
        sem = student.get("semester")
        career = student.get("career_path")

        academic = ctx.get("academic_overview") or {}
        overall = academic.get("overall")
        subjects: list[dict[str, Any]] = academic.get("subjects") or []
        topics: list[dict[str, Any]] = academic.get("topics") or []
        insights: list[dict[str, Any]] = ctx.get("insights") or []
        goals: list[dict[str, Any]] = ctx.get("goals") or []

        sorted_subjects = sorted(
            [s for s in subjects if s.get("average") is not None],
            key=lambda s: s["average"],
        )
        weakest_subj = sorted_subjects[0] if sorted_subjects else None
        strongest_subj = sorted_subjects[-1] if sorted_subjects else None

        sorted_topics = sorted(
            [t for t in topics if t.get("percent") is not None],
            key=lambda t: t["percent"],
        )
        weak_topics = sorted_topics[:3]

        theory_gap_subjs = [
            s for s in subjects
            if s.get("theory_average") is not None and s.get("practical_average") is not None
            and abs(s["theory_average"] - s["practical_average"]) >= 10
        ]

        q = user_message.lower()
        lines: list[str] = []

        header_bits = [f"Hi {first_name}"]
        if sem:
            header_bits.append(f"Sem {sem} ({dept})")
        if career:
            header_bits.append(f"Target: {career}")
        lines.append(f"### Personal Mentor Brief — {' · '.join(header_bits)}")

        if overall is not None:
            lines.append(f"- **Verified Overall Average:** `{overall}%` across `{len(subjects)}` subjects.")
        else:
            lines.append("- **Verified Overall Average:** Insufficient assessment records yet—complete a diagnostic quiz to establish a baseline.")

        if any(k in q for k in ["7-day", "7 day", "plan", "schedule", "sprint", "study plan"]):
            focus_name = weakest_subj["subject"] if weakest_subj else "your lowest-scoring subject"
            topic_names = ", ".join(t["topic"] for t in weak_topics[:2]) if weak_topics else "core foundational concepts"
            lines.append("\n**Your 7-Day Focused Execution Sprint:**")
            lines.append(f"- **Day 1–2 (Diagnosis & Recall):** Review mistakes in **{focus_name}** ({weakest_subj['average']}% avg) and map notes on {topic_names}." if weakest_subj else f"- **Day 1–2:** Run diagnostics to locate weak topics in {topic_names}.")
            lines.append("- **Day 3–4 (Active Practice):** Solve 2 timed problem sets + 1 lab/practical exercise without notes.")
            lines.append("- **Day 5 (Theory-to-Lab Bridge):** Explain 3 key mechanisms aloud and implement one mini-example.")
            lines.append("- **Day 6 (Verification Quiz):** Retake a Diagnostic Quiz in STUDENT OS to verify score lift.")
            lines.append("- **Day 7 (Consolidation):** Log a 30-min spaced-repetition review in Growth and update your Planner.")
        elif any(k in q for k in ["theory", "practical", "lab", "gap"]):
            if theory_gap_subjs:
                lines.append("\n**Theory vs. Practical Imbalances Detected:**")
                for s in theory_gap_subjs[:3]:
                    diff = round(s["theory_average"] - s["practical_average"], 1)
                    side = "higher in theory than practical" if diff > 0 else "higher in practical than theory"
                    lines.append(f"- **{s['subject']}:** Theory `{s['theory_average']}%` vs Practical `{s['practical_average']}%` ({abs(diff)} pts {side}).")
                lines.append("\n**Recommended Bridge Action:** Convert each conceptual rule into a 20-minute hands-on drill (or vice versa) before your next assessment.")
            else:
                lines.append("\n**Theory vs. Practical Status:** Your recorded theory and practical averages show no major imbalance (>=10 pts gap) right now.")
        elif any(k in q for k in ["topic", "focus", "weak", "priority", "subject", "first"]):
            if weakest_subj:
                lines.append(
                    f"\n**Highest Priority Subject:** **{weakest_subj['subject']}** at `{weakest_subj['average']}%`"
                    + (f" (compared to your strongest subject **{strongest_subj['subject']}** at `{strongest_subj['average']}%`)." if strongest_subj and strongest_subj != weakest_subj else ".")
                )
            if weak_topics:
                lines.append("\n**Lowest-Scoring Topics to Tackle First:**")
                for t in weak_topics:
                    lines.append(f"- **{t['topic']}** ({t['subject']}): `{t['percent']}%`")
            if insights:
                lines.append("\n**Top Detected Grey Areas:**")
                for ins in insights[:2]:
                    lines.append(f"- **{ins['title']}** ({ins['priority']} priority): {ins['recommended_action']}")
        else:
            if weakest_subj:
                lines.append(f"\n**Immediate Focus Area:** **{weakest_subj['subject']}** (`{weakest_subj['average']}%`).")
            if weak_topics:
                lines.append(f"**Weakest Topic Signal:** **{weak_topics[0]['topic']}** (`{weak_topics[0]['percent']}%`).")
            if insights:
                lines.append(f"**Active Grey Areas:** `{len(insights)}` detected — top item: *{insights[0]['title']}*.")
            active_goals = [g for g in goals if g.get("status") == "active"]
            lines.append(f"**Active Goals:** `{len(active_goals)}` currently in progress.")

        if career:
            lines.append(f"\n**Career Alignment ({career}):** Prioritize subjects and diagnostic sprints directly tied to **{career}** competencies, and use the *What-If Simulator* to test how +10% in your weakest subject shifts your readiness.")

        if persona == "socratic_tutor":
            target_topic = weak_topics[0]["topic"] if weak_topics else (weakest_subj["subject"] if weakest_subj else "your current module")
            lines.append(f"\n**Quick Check:** Before you start studying **{target_topic}**, what is the single sub-concept that slowed you down most in the last assessment?")

        lines.append("\n*Tip: Click **Configure API Key** above anytime to connect OpenAI, Google Gemini, Groq, or OpenRouter for full conversational AI, or click **Save as Study Goal** to push these steps into your Planner.*")
        return "\n".join(lines)
