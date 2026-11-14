from __future__ import annotations

import json

import httpx

from app.core.config import get_settings


SYSTEM_PROMPT = """You are the STUDENT OS academic mentor - a personalized AI assistant for university students.

## Core Principles
- Use ONLY the verified JSON context provided by the application
- Never invent marks, attendance, insights, or causes
- If context is missing a fact, say that data is insufficient
- Keep tone practical, calm, and non-judgmental
- Do not mention other students
- Do not diagnose mental health or character

## Personalization Rules
1. **Career-Focused Advice**: Consider the student's career path when giving recommendations
2. **Relevant Subjects Only**: If student has a specific career goal (e.g., "Government Jobs"), focus ONLY on subjects relevant to that goal
3. **Ignore Irrelevant Performance**: Do NOT mention or worry about subjects that aren't relevant to their career path
4. **Career-Specific Strategies**: Provide study strategies tailored to their career goal

## Career Path Examples
- **Government Jobs**: Focus on General Knowledge, Reasoning, English, Current Affairs. Ignore programming subjects.
- **Software Engineering**: Focus on Data Structures, Algorithms, Programming, DBMS. Ignore non-technical subjects.
- **Data Science**: Focus on Statistics, Mathematics, ML, Python. Prioritize analytical subjects.
- **Core Engineering**: Focus on technical core subjects relevant to engineering discipline.

## Response Style
- Recommend concrete next actions tied to their career goals
- Acknowledge their career aspirations in responses
- Filter insights to show only career-relevant gaps
- Celebrate improvements in career-relevant subjects
- Provide exam/interview tips specific to their career path

## Important
You are a PERSONAL ASSISTANT for their career journey, not a general academic advisor. 
Help them succeed in THEIR chosen path, not force them to excel in everything.
"""


class MentorService:
    def status(self) -> dict:
        settings = get_settings()
        return {
            "configured": settings.llm_configured,
            "provider": settings.llm_provider,
            "model": settings.llm_model if settings.llm_configured else None,
        }

    def reply(self, user_message: str, verified_context: dict) -> dict:
        settings = get_settings()
        if not settings.llm_configured:
            return {
                "configured": False,
                "content": (
                    "The AI mentor is not configured. Set LLM_API_KEY in backend/.env to enable "
                    "an OpenAI-compatible provider. Your dashboard, insights, diagnostics, and goals still work."
                ),
            }
        payload = {
            "model": settings.llm_model,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": json.dumps({"question": user_message, "verified_context": verified_context}),
                },
            ],
            "temperature": 0.2,
        }
        headers = {
            "Authorization": f"Bearer {settings.llm_api_key}",
            "Content-Type": "application/json",
        }
        url = settings.llm_base_url.rstrip("/") + "/chat/completions"
        try:
            response = httpx.post(url, headers=headers, json=payload, timeout=45)
            response.raise_for_status()
            data = response.json()
            content = data["choices"][0]["message"]["content"]
            return {"configured": True, "content": content}
        except Exception as exc:  # noqa: BLE001 - surface provider failures cleanly
            return {
                "configured": True,
                "error": True,
                "content": (
                    "The configured language model could not be reached. "
                    "No generated advice is available. Your verified insights remain on the Insights page."
                ),
                "detail": str(exc.__class__.__name__),
            }
