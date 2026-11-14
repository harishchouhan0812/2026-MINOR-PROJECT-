from app.ai.provider import MentorService


def test_mentor_without_key_is_explicit(monkeypatch):
    from app.core.config import get_settings

    get_settings.cache_clear()
    monkeypatch.setenv("LLM_API_KEY", "")
    get_settings.cache_clear()
    result = MentorService().reply("Explain my insights", {"insights": []})
    assert result["configured"] is False
    assert "not configured" in result["content"].lower()
    get_settings.cache_clear()
