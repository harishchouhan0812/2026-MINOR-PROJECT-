"""Transparent, rule-based Grey Area Detection Engine.

The engine never invents marks. It only comments on supplied records and
labels confidence from evidence volume. It does not diagnose causes.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from statistics import mean
from typing import Any


MIN_RELATIVE_GAP = 12.0
MIN_DECLINE_POINTS = 15.0
MIN_THEORY_PRACTICAL_GAP = 20.0
MIN_TOPIC_GAP = 15.0
LOW_TOPIC_THRESHOLD = 55.0
SKILL_GAP_LEVEL = 3


@dataclass
class AssessmentRecord:
    assessment_id: int
    subject_id: int
    subject_name: str
    name: str
    assessment_type: str
    max_marks: float
    marks_obtained: float
    scheduled_at: str | None = None

    @property
    def percent(self) -> float | None:
        if self.max_marks is None or self.max_marks <= 0:
            return None
        if self.marks_obtained is None:
            return None
        if self.marks_obtained < 0 or self.marks_obtained > self.max_marks:
            return None
        return round((self.marks_obtained / self.max_marks) * 100, 1)


@dataclass
class TopicRecord:
    topic_id: int
    topic_name: str
    subject_id: int
    subject_name: str
    score_percent: float
    source: str


@dataclass
class AttendanceRecord:
    subject_id: int
    subject_name: str
    attended: int
    conducted: int

    @property
    def percent(self) -> float | None:
        if self.conducted is None or self.conducted <= 0:
            return None
        if self.attended is None or self.attended < 0:
            return None
        if self.attended > self.conducted:
            return None
        return round((self.attended / self.conducted) * 100, 1)


@dataclass
class SkillRecord:
    skill_name: str
    self_level: int
    is_self_reported: bool = True


@dataclass
class RequiredSkill:
    skill_name: str
    importance: str = "core"


@dataclass
class InsightDraft:
    fingerprint: str
    category: str
    title: str
    explanation: str
    evidence: dict[str, Any]
    confidence: str
    priority: str
    recommended_action: str
    extra: dict[str, Any] = field(default_factory=dict)


def _confidence(sample_size: int, *, high: int = 3, medium: int = 2) -> str:
    if sample_size >= high:
        return "high"
    if sample_size >= medium:
        return "medium"
    if sample_size == 1:
        return "low"
    return "insufficient"


def _priority(gap: float, confidence: str) -> str:
    if confidence == "insufficient":
        return "low"
    if gap >= 25 and confidence in {"high", "medium"}:
        return "high"
    if gap >= 15:
        return "medium"
    return "low"


class GreyAreaEngine:
    def detect(
        self,
        *,
        assessments: list[AssessmentRecord],
        topics: list[TopicRecord],
        attendance: list[AttendanceRecord],
        skills: list[SkillRecord],
        required_skills: list[RequiredSkill],
        career_name: str | None,
    ) -> list[InsightDraft]:
        drafts: list[InsightDraft] = []
        drafts.extend(self.academic_gaps(assessments))
        drafts.extend(self.performance_declines(assessments))
        drafts.extend(self.theory_practical_gaps(assessments))
        drafts.extend(self.topic_gaps(topics))
        drafts.extend(self.consistency_gaps(attendance))
        drafts.extend(self.career_skill_gaps(skills, required_skills, career_name))
        return drafts

    def academic_gaps(self, assessments: list[AssessmentRecord]) -> list[InsightDraft]:
        by_subject: dict[int, list[AssessmentRecord]] = {}
        for record in assessments:
            percent = record.percent
            if percent is None:
                continue
            by_subject.setdefault(record.subject_id, []).append(record)

        eligible: list[tuple[int, str, float, int]] = []
        for subject_id, records in by_subject.items():
            if len(records) < 2:
                continue
            percents = [item.percent for item in records if item.percent is not None]
            eligible.append((subject_id, records[0].subject_name, mean(percents), len(percents)))

        if len(eligible) < 2:
            return []

        overall = mean(item[2] for item in eligible)
        insights: list[InsightDraft] = []
        for subject_id, name, avg, n in eligible:
            gap = overall - avg
            if gap < MIN_RELATIVE_GAP:
                continue
            confidence = _confidence(n)
            insights.append(
                InsightDraft(
                    fingerprint=f"academic:{subject_id}",
                    category="academic_performance_gap",
                    title=f"Relative subject gap in {name}",
                    explanation=(
                        f"{name} averages {avg:.1f}% across {n} assessments, which is "
                        f"{gap:.1f} percentage points below your {len(eligible)}-subject mean of {overall:.1f}%. "
                        "This is a relative comparison of your own records, not a ranking against other students."
                    ),
                    evidence={
                        "subject": name,
                        "subject_average": round(avg, 1),
                        "comparison_mean": round(overall, 1),
                        "gap_points": round(gap, 1),
                        "assessment_count": n,
                        "method": "Subject mean versus the student's mean of subjects that have at least two assessments.",
                    },
                    confidence=confidence,
                    priority=_priority(gap, confidence),
                    recommended_action=f"Review recent {name} assessments and schedule focused practice on the lowest-scoring topics.",
                )
            )
        return insights

    def performance_declines(self, assessments: list[AssessmentRecord]) -> list[InsightDraft]:
        by_subject: dict[int, list[AssessmentRecord]] = {}
        for record in assessments:
            if record.percent is None:
                continue
            if record.assessment_type == "practical":
                continue
            by_subject.setdefault(record.subject_id, []).append(record)

        insights: list[InsightDraft] = []
        for subject_id, records in by_subject.items():
            ordered = sorted(
                records,
                key=lambda item: (item.scheduled_at or "", item.assessment_id),
            )
            if len(ordered) < 3:
                continue
            first = ordered[0].percent
            last = ordered[-1].percent
            if first is None or last is None:
                continue
            drop = first - last
            if drop < MIN_DECLINE_POINTS:
                continue
            series = [
                {
                    "assessment": item.name,
                    "percent": item.percent,
                    "marks_obtained": item.marks_obtained,
                    "max_marks": item.max_marks,
                    "date": item.scheduled_at,
                }
                for item in ordered
            ]
            confidence = _confidence(len(ordered))
            insights.append(
                InsightDraft(
                    fingerprint=f"decline:{subject_id}",
                    category="performance_decline",
                    title=f"Performance decline in {ordered[0].subject_name}",
                    explanation=(
                        f"Recorded theory/mixed scores in {ordered[0].subject_name} moved from "
                        f"{first:.1f}% on {ordered[0].name} to {last:.1f}% on {ordered[-1].name}, "
                        f"a change of {drop:.1f} percentage points. The records do not explain why this happened."
                    ),
                    evidence={
                        "previous_performance": first,
                        "latest_performance": last,
                        "percentage_point_change": round(-drop, 1),
                        "assessments": series,
                        "method": "First chronological comparable assessment versus the latest, requiring at least three records.",
                    },
                    confidence=confidence,
                    priority=_priority(drop, confidence),
                    recommended_action=(
                        "Compare the latest paper with the first one, list topics that were missed, "
                        "and complete a short diagnostic on those topics before the next assessment."
                    ),
                )
            )
        return insights

    def theory_practical_gaps(self, assessments: list[AssessmentRecord]) -> list[InsightDraft]:
        by_subject: dict[int, list[AssessmentRecord]] = {}
        for record in assessments:
            if record.percent is None:
                continue
            by_subject.setdefault(record.subject_id, []).append(record)

        insights: list[InsightDraft] = []
        for subject_id, records in by_subject.items():
            theory = [item for item in records if item.assessment_type == "theory"]
            practical = [item for item in records if item.assessment_type == "practical"]
            if not theory or not practical:
                continue
            theory_avg = mean(item.percent for item in theory if item.percent is not None)
            practical_avg = mean(item.percent for item in practical if item.percent is not None)
            gap = theory_avg - practical_avg
            if abs(gap) < MIN_THEORY_PRACTICAL_GAP:
                continue
            sample = len(theory) + len(practical)
            confidence = _confidence(sample, high=4, medium=3)
            if len(theory) == 1 or len(practical) == 1:
                confidence = "low" if confidence == "high" else confidence
            stronger = "theory" if gap > 0 else "practical"
            weaker = "practical" if gap > 0 else "theory"
            insights.append(
                InsightDraft(
                    fingerprint=f"theory_practical:{subject_id}",
                    category="theory_practical_gap",
                    title=f"{stronger.title()}–{weaker} gap in {records[0].subject_name}",
                    explanation=(
                        f"Your {stronger} average in {records[0].subject_name} is {max(theory_avg, practical_avg):.1f}%, "
                        f"while your {weaker} average is {min(theory_avg, practical_avg):.1f}%. "
                        "Only theory and practical records from the same subject were compared."
                    ),
                    evidence={
                        "theory_average": round(theory_avg, 1),
                        "practical_average": round(practical_avg, 1),
                        "theory_assessments": len(theory),
                        "practical_assessments": len(practical),
                        "gap_points": round(abs(gap), 1),
                        "method": "Mean of theory assessments versus mean of practical assessments in the same subject.",
                    },
                    confidence=confidence,
                    priority=_priority(abs(gap), confidence),
                    recommended_action=(
                        "Add short implementation exercises after each lecture so practical work uses the same ideas as the theory notes."
                        if weaker == "practical"
                        else "Add written recall practice for the concepts you already implement in labs."
                    ),
                )
            )
        return insights

    def topic_gaps(self, topics: list[TopicRecord]) -> list[InsightDraft]:
        by_subject: dict[int, list[TopicRecord]] = {}
        for record in topics:
            if record.score_percent is None:
                continue
            by_subject.setdefault(record.subject_id, []).append(record)

        insights: list[InsightDraft] = []
        for subject_id, records in by_subject.items():
            if len(records) < 3:
                continue
            subject_mean = mean(item.score_percent for item in records)
            for record in records:
                gap = subject_mean - record.score_percent
                if gap < MIN_TOPIC_GAP or record.score_percent >= LOW_TOPIC_THRESHOLD:
                    continue
                confidence = "medium" if record.source == "assessment" else "low"
                insights.append(
                    InsightDraft(
                        fingerprint=f"topic:{record.topic_id}",
                        category="topic_learning_gap",
                        title=f"Topic practice needed: {record.topic_name}",
                        explanation=(
                            f"In {record.subject_name}, {record.topic_name} is at {record.score_percent:.1f}%, "
                            f"{gap:.1f} points below your topic mean of {subject_mean:.1f}% for this subject."
                        ),
                        evidence={
                            "topic": record.topic_name,
                            "subject": record.subject_name,
                            "topic_score": record.score_percent,
                            "subject_topic_mean": round(subject_mean, 1),
                            "source": record.source,
                            "method": "Topic score versus the student's mean of mapped topics in the same subject.",
                        },
                        confidence=confidence,
                        priority=_priority(gap, confidence),
                        recommended_action=f"Work through a short {record.topic_name} diagnostic and two targeted practice tasks before revisiting mixed questions.",
                    )
                )
        return insights

    def consistency_gaps(self, attendance: list[AttendanceRecord]) -> list[InsightDraft]:
        usable = [item for item in attendance if item.percent is not None]
        if len(usable) < 2:
            return []
        percents = [item.percent for item in usable if item.percent is not None]
        avg = mean(percents)
        if avg >= 75:
            return []
        confidence = _confidence(len(usable), high=4, medium=2)
        insights = [
            InsightDraft(
                fingerprint="consistency:attendance",
                category="consistency_gap",
                title="Attendance records suggest uneven contact time",
                explanation=(
                    f"Where attendance summaries exist, average recorded presence is {avg:.1f}%. "
                    "Missing days are not treated as a character judgment; they only indicate fewer recorded contact hours."
                ),
                evidence={
                    "average_attendance": round(avg, 1),
                    "subjects": [
                        {"subject": item.subject_name, "percent": item.percent, "attended": item.attended, "conducted": item.conducted}
                        for item in usable
                    ],
                    "method": "Mean of subject attendance summaries with conducted > 0. No score is invented when summaries are missing.",
                },
                confidence=confidence,
                priority="medium" if avg < 65 else "low",
                recommended_action="Identify the subjects with the lowest recorded presence and plan catch-up notes or faculty office hours for those topics.",
            )
        ]
        return insights

    def career_skill_gaps(
        self,
        skills: list[SkillRecord],
        required_skills: list[RequiredSkill],
        career_name: str | None,
    ) -> list[InsightDraft]:
        if not career_name or not required_skills:
            return []
        reported = {item.skill_name.lower(): item for item in skills}
        missing: list[dict[str, Any]] = []
        for required in required_skills:
            current = reported.get(required.skill_name.lower())
            if current is None:
                missing.append(
                    {
                        "skill": required.skill_name,
                        "importance": required.importance,
                        "self_level": None,
                        "status": "not_reported",
                    }
                )
            elif current.self_level < SKILL_GAP_LEVEL:
                missing.append(
                    {
                        "skill": required.skill_name,
                        "importance": required.importance,
                        "self_level": current.self_level,
                        "status": "self_reported_below_threshold",
                    }
                )
        if not missing:
            return []
        names = ", ".join(item["skill"] for item in missing)
        return [
            InsightDraft(
                fingerprint=f"career:{career_name.lower().replace(' ', '_')}",
                category="career_skill_gap",
                title=f"Self-reported skill gaps for {career_name}",
                explanation=(
                    f"For the selected path '{career_name}', these skills are missing or self-rated below 3/5: {names}. "
                    "Skill levels are self-reported and have not been independently verified."
                ),
                evidence={
                    "career_path": career_name,
                    "gaps": missing,
                    "method": "Compare declared skills with the catalogue for the selected career path. Unverified self-ratings only.",
                },
                confidence="low",
                priority="medium",
                recommended_action="Pick one core missing skill, complete a small project that uses it, then update the self-assessment.",
            )
        ]
