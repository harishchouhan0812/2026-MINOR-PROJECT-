"""
ML Prediction Service
Load trained model, scaler, and feature metadata to predict student risk
and surface explainable risk drivers.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

MODELS_DIR = Path(__file__).resolve().parent / "models"


class RiskPredictor:
    def __init__(self, model_path: str | Path | None = None):
        """Load the trained model, scaler, and feature schema."""
        self.model = None
        self.scaler = None
        self.feature_names: list[str] | None = None
        self.metadata: dict[str, Any] = {}
        resolved = Path(model_path) if model_path else MODELS_DIR / "best_model.pkl"
        self.load_model(resolved)

    def load_model(self, model_path: Path) -> None:
        if not model_path.exists():
            return
        try:
            self.model = joblib.load(model_path)

            # Check both <stem>_scaler.pkl and standard scaler.pkl
            candidate_scalers = [
                model_path.parent / "scaler.pkl",
                model_path.with_name(model_path.stem + "_scaler.pkl"),
            ]
            for sp in candidate_scalers:
                if sp.exists():
                    self.scaler = joblib.load(sp)
                    break

            feature_path = model_path.parent / "feature_names.pkl"
            if feature_path.exists():
                self.feature_names = list(joblib.load(feature_path))

            meta_path = model_path.parent / "model_metadata.pkl"
            if meta_path.exists():
                raw_meta = joblib.load(meta_path)
                self.metadata = {
                    "model_name": str(raw_meta.get("model_name", "ML Classifier")),
                    "f1_score": float(raw_meta.get("f1_score", 0.0)),
                    "needs_scaling": bool(raw_meta.get("needs_scaling", self.scaler is not None)),
                    "timestamp": str(raw_meta.get("timestamp", "")),
                }
        except Exception:
            self.model = None
            self.scaler = None

    def _build_feature_row(self, student_data: dict[str, Any]) -> np.ndarray:
        overall = float(student_data.get("overall_percentage", 0.0) or 0.0)
        attendance = float(student_data.get("attendance_percentage", 0.0) or 0.0)
        points = float(student_data.get("total_points", 0.0) or 0.0)
        activities = float(student_data.get("activity_count", 0.0) or 0.0)
        completed_goals = float(student_data.get("completed_goals", 0.0) or 0.0)
        active_goals = float(student_data.get("active_goals", 0.0) or 0.0)
        total_goals = float(student_data.get("total_goals", completed_goals + active_goals) or 0.0)
        perf_std = float(student_data.get("performance_std", 8.0) or 0.0)
        perf_min = float(student_data.get("performance_min", max(0.0, overall - perf_std * 1.2)) or 0.0)
        perf_max = float(student_data.get("performance_max", min(100.0, overall + perf_std * 1.2)) or 0.0)
        perf_range = max(0.0, perf_max - perf_min)
        assessment_count = float(student_data.get("assessment_count", 4) or 0.0)
        failing_assessments = float(
            student_data.get("failing_assessments", 1 if overall < 60 else 0) or 0.0
        )
        failing_rate = (failing_assessments / assessment_count) if assessment_count > 0 else 0.0
        perf_trend = float(student_data.get("performance_trend", 0.0) or 0.0)
        total_classes = float(student_data.get("total_classes", 60) or 0.0)
        classes_missed = float(
            student_data.get("classes_missed", max(0.0, total_classes * (1.0 - attendance / 100.0)))
        )
        attendance_rate = attendance / 100.0
        attendance_std = float(student_data.get("attendance_std", 0.0) or 0.0)
        attendance_consistency = float(student_data.get("attendance_consistency", 1.0))
        goal_completion_rate = (completed_goals / total_goals) if total_goals > 0 else 0.0
        engagement_level = min(1.0, (activities / 30.0) * 0.6 + (points / 600.0) * 0.4)
        risk_flag_count = float(
            int(overall < 60) + int(attendance < 75) + int(activities < 5) + int(failing_assessments > 0)
        )

        feature_map = {
            "semester": float(student_data.get("semester", 1) or 1),
            "department_id": float(student_data.get("department_id", 1) or 1),
            "overall_percentage": overall,
            "performance_std": perf_std,
            "performance_min": perf_min,
            "performance_max": perf_max,
            "performance_range": perf_range,
            "assessment_count": assessment_count,
            "failing_assessments": failing_assessments,
            "failing_rate": failing_rate,
            "performance_trend": perf_trend,
            "attendance_percentage": attendance,
            "total_classes": total_classes,
            "classes_missed": classes_missed,
            "attendance_rate": attendance_rate,
            "attendance_std": attendance_std,
            "attendance_consistency": attendance_consistency,
            "activity_count": activities,
            "completed_goals": completed_goals,
            "active_goals": active_goals,
            "total_goals": total_goals,
            "goal_completion_rate": goal_completion_rate,
            "total_points": points,
            "engagement_level": engagement_level,
            "risk_flag_count": risk_flag_count,
        }

        ordered_cols = self.feature_names or [
            "overall_percentage",
            "attendance_percentage",
            "total_points",
            "activity_count",
            "completed_goals",
            "performance_std",
            "semester",
        ]
        return pd.DataFrame([{col: feature_map.get(col, 0.0) for col in ordered_cols}], columns=ordered_cols)

    def explain_drivers(self, student_data: dict[str, Any]) -> list[dict[str, str]]:
        drivers: list[dict[str, str]] = []
        overall = float(student_data.get("overall_percentage", 0.0) or 0.0)
        attendance = float(student_data.get("attendance_percentage", 0.0) or 0.0)
        points = float(student_data.get("total_points", 0.0) or 0.0)
        activities = float(student_data.get("activity_count", 0.0) or 0.0)
        failing = int(student_data.get("failing_assessments", 0) or 0)

        if overall < 45:
            drivers.append({"severity": "critical", "factor": "Academic Score", "detail": f"Critical overall score ({overall:.1f}% < 45%)"})
        elif overall < 60:
            drivers.append({"severity": "high", "factor": "Academic Score", "detail": f"Below passing benchmark ({overall:.1f}% < 60%)"})
        elif overall < 70:
            drivers.append({"severity": "moderate", "factor": "Academic Margin", "detail": f"Borderline average ({overall:.1f}%)"})

        if attendance < 65:
            drivers.append({"severity": "critical", "factor": "Attendance", "detail": f"Severe absenteeism ({attendance:.1f}% < 65%)"})
        elif attendance < 75:
            drivers.append({"severity": "high", "factor": "Attendance", "detail": f"Below 75% attendance requirement ({attendance:.1f}%)"})

        if failing >= 2:
            drivers.append({"severity": "high", "factor": "Failed Assessments", "detail": f"{failing} assessments below 50%"})

        if activities < 3 or points < 300:
            drivers.append({"severity": "moderate", "factor": "Engagement", "detail": f"Low study telemetry ({int(activities)} logs, {int(points)} pts)"})

        return drivers

    def predict_single(self, student_data: dict[str, Any]) -> dict[str, Any]:
        """Predict risk for a single student with probability, tier, and drivers."""
        drivers = self.explain_drivers(student_data)
        if self.model is None:
            result = self._rule_based_prediction(student_data)
            result["drivers"] = drivers
            return result

        try:
            features = self._build_feature_row(student_data)
            needs_scaling = self.metadata.get("needs_scaling", True)
            if self.scaler is not None and needs_scaling:
                features = self.scaler.transform(features)
                # Guard against near-zero variance columns in StandardScaler blowing up SVM
                features = np.clip(features, -10.0, 10.0)

            prediction = int(self.model.predict(features)[0])
            if hasattr(self.model, "predict_proba"):
                probability = float(self.model.predict_proba(features)[0][1])
            else:
                probability = 0.85 if prediction == 1 else 0.15

            tier = self._risk_tier(probability, float(student_data.get("overall_percentage", 0.0) or 0.0))
            return {
                "at_risk": bool(prediction == 1 or probability >= 0.5),
                "risk_probability": round(probability, 3),
                "risk_tier": tier,
                "confidence": round(abs(probability - 0.5) * 2, 3),
                "method": "ml",
                "model_name": self.metadata.get("model_name", "ML Classifier"),
                "drivers": drivers,
            }
        except Exception:
            result = self._rule_based_prediction(student_data)
            result["drivers"] = drivers
            return result

    @staticmethod
    def _risk_tier(probability: float, overall_pct: float) -> str:
        if overall_pct < 45 or probability >= 0.8:
            return "critical"
        if overall_pct < 60 or probability >= 0.55:
            return "high"
        if overall_pct < 72 or probability >= 0.3:
            return "moderate"
        return "low"

    def _rule_based_prediction(self, student_data: dict[str, Any]) -> dict[str, Any]:
        overall_pct = float(student_data.get("overall_percentage", 0.0) or 0.0)
        attendance_pct = float(student_data.get("attendance_percentage", 80.0) or 0.0)
        at_risk = overall_pct < 60 or attendance_pct < 65

        if overall_pct < 60:
            risk_prob = min(0.98, 0.52 + (60 - overall_pct) / 120.0)
        else:
            risk_prob = max(0.03, 0.48 - (overall_pct - 60) / 85.0)
        if attendance_pct < 75:
            risk_prob = min(0.99, risk_prob + 0.15)

        return {
            "at_risk": at_risk,
            "risk_probability": round(risk_prob, 3),
            "risk_tier": self._risk_tier(risk_prob, overall_pct),
            "confidence": round(abs(risk_prob - 0.5) * 2, 3),
            "method": "rule-based",
            "model_name": "Heuristic Risk Engine",
        }

    def predict_batch(self, students_data: list[dict[str, Any]]) -> list[dict[str, Any]]:
        return [self.predict_single(student) for student in students_data]


_predictor: RiskPredictor | None = None


def get_predictor() -> RiskPredictor:
    global _predictor
    if _predictor is None:
        _predictor = RiskPredictor()
    return _predictor
