"""
ML Model Training Pipeline for Student Risk Prediction
Compares multiple models and saves the best one
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, classification_report
import joblib
import os


def prepare_training_data(db):
    """Extract features from database"""
    from app.database.session import SessionLocal
    from app.models import Student, AssessmentResult, AttendanceSummary, LearningActivity, StudentGoal
    
    # Fetch all student data
    students = db.query(Student).all()
    
    data = []
    for student in students:
        # Calculate features (same as faculty dashboard)
        activity_count = db.query(LearningActivity).filter(
            LearningActivity.student_id == student.id
        ).count()
        
        completed_goals = db.query(StudentGoal).filter(
            StudentGoal.student_id == student.id,
            StudentGoal.status == "completed"
        ).count()
        
        total_points = (activity_count * 10) + (completed_goals * 100)
        
        # Assessment performance
        results = db.query(AssessmentResult).filter(
            AssessmentResult.student_id == student.id
        ).all()
        
        if results:
            marks = [r.marks_obtained for r in results]
            max_marks = [r.assessment.max_marks for r in results if r.assessment]
            overall_percentage = (sum(marks) / sum(max_marks) * 100) if sum(max_marks) > 0 else 0
            performance_std = np.std([m / mx * 100 for m, mx in zip(marks, max_marks) if mx > 0]) if len(marks) > 0 else 0
        else:
            overall_percentage = 0
            performance_std = 0
        
        # Attendance
        attendance_records = db.query(AttendanceSummary).filter(
            AttendanceSummary.student_id == student.id
        ).all()
        
        if attendance_records:
            total_attended = sum(a.attended for a in attendance_records)
            total_conducted = sum(a.conducted for a in attendance_records)
            attendance_pct = (total_attended / total_conducted * 100) if total_conducted > 0 else 0
        else:
            attendance_pct = 0
        
        # Target: at_risk = 1 if overall_percentage < 60, else 0
        # In real system, this would be actual pass/fail outcome
        at_risk = 1 if overall_percentage < 60 else 0
        
        data.append({
            'overall_percentage': overall_percentage,
            'attendance_percentage': attendance_pct,
            'total_points': total_points,
            'activity_count': activity_count,
            'completed_goals': completed_goals,
            'performance_std': performance_std,
            'semester': student.semester or 1,
            'at_risk': at_risk
        })
    
    return pd.DataFrame(data)


def train_and_compare_models(df):
    """Train multiple models and compare their performance"""
    
    # Prepare features and target
    X = df.drop('at_risk', axis=1)
    y = df['at_risk']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Define models to compare
    models = {
        'Logistic Regression': LogisticRegression(random_state=42, max_iter=1000),
        'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42),
        'Gradient Boosting': GradientBoostingClassifier(n_estimators=100, random_state=42),
        'SVM': SVC(kernel='rbf', probability=True, random_state=42),
        'Naive Bayes': GaussianNB()
    }
    
    results = []
    
    print("\n" + "="*80)
    print("MODEL COMPARISON - Student At-Risk Prediction")
    print("="*80)
    print(f"\nTraining set: {len(X_train)} students")
    print(f"Test set: {len(X_test)} students")
    print(f"At-risk students: {y.sum()} ({y.sum()/len(y)*100:.1f}%)")
    print("\n" + "-"*80)
    
    best_model = None
    best_score = 0
    best_name = ""
    
    for name, model in models.items():
        # Train model
        if name in ['SVM', 'Logistic Regression', 'Naive Bayes']:
            model.fit(X_train_scaled, y_train)
            y_pred = model.predict(X_test_scaled)
            y_proba = model.predict_proba(X_test_scaled)[:, 1]
        else:
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            y_proba = model.predict_proba(X_test)[:, 1]
        
        # Calculate metrics
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred)
        recall = recall_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        roc_auc = roc_auc_score(y_test, y_proba)
        
        results.append({
            'Model': name,
            'Accuracy': accuracy,
            'Precision': precision,
            'Recall': recall,
            'F1-Score': f1,
            'ROC-AUC': roc_auc
        })
        
        # Track best model (by F1-score)
        if f1 > best_score:
            best_score = f1
            best_model = (model, scaler if name in ['SVM', 'Logistic Regression', 'Naive Bayes'] else None)
            best_name = name
        
        print(f"\n{name}:")
        print(f"  Accuracy:  {accuracy:.3f}")
        print(f"  Precision: {precision:.3f}")
        print(f"  Recall:    {recall:.3f}")
        print(f"  F1-Score:  {f1:.3f}")
        print(f"  ROC-AUC:   {roc_auc:.3f}")
    
    print("\n" + "="*80)
    print(f"🏆 BEST MODEL: {best_name} (F1-Score: {best_score:.3f})")
    print("="*80 + "\n")
    
    # Create results dataframe
    results_df = pd.DataFrame(results).sort_values('F1-Score', ascending=False)
    
    return results_df, best_model, best_name, scaler


def save_best_model(model_tuple, model_name, scaler, feature_names):
    """Save the best model to disk"""
    os.makedirs('ml_service/models', exist_ok=True)
    
    model, model_scaler = model_tuple
    
    # Save model
    model_path = f'ml_service/models/{model_name.lower().replace(" ", "_")}.pkl'
    joblib.dump(model, model_path)
    
    # Save scaler if used
    if model_scaler:
        scaler_path = f'ml_service/models/scaler.pkl'
        joblib.dump(model_scaler, scaler_path)
    
    # Save as "best_model" for easy loading
    joblib.dump(model, 'ml_service/models/best_model.pkl')
    if model_scaler:
        joblib.dump(model_scaler, 'ml_service/models/best_model_scaler.pkl')
    
    # Save feature names
    joblib.dump(feature_names, 'ml_service/models/feature_names.pkl')
    
    print(f"✅ Model saved to: {model_path}")
    print(f"✅ Best model saved to: ml_service/models/best_model.pkl")


if __name__ == "__main__":
    # This would be run as a standalone script
    print("To train models, run this script after setting up the database connection")
    print("\nExample usage:")
    print("  python -m ml_service.train_models")
