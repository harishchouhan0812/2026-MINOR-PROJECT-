from app.api.diagnostics import router  # noqa: F401


def test_quiz_score_math():
    correct = 3
    total = 4
    assert round((correct / total) * 100, 1) == 75.0
