#!/usr/bin/env python3
"""
PathoWatch AI - Model Training Pipeline
Loads dataset, fits a Random Forest Classifier, evaluates parameters, and exports files.
Author: PathoWatch AI Core Team
"""

import os
import datetime
import joblib
import pandas as pd
import numpy as np
try:
    import matplotlib.pyplot as plt
except ImportError:
    plt = None
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score,
    precision_recall_fscore_support,
    classification_report,
    confusion_matrix
)

# Paths configuration
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASETS_DIR = os.path.join(BASE_DIR, "datasets")
SAVED_MODELS_DIR = os.path.join(BASE_DIR, "saved_models")
EVALUATION_DIR = os.path.join(BASE_DIR, "evaluation")

# Ensure folders exist
os.makedirs(SAVED_MODELS_DIR, exist_ok=True)
os.makedirs(EVALUATION_DIR, exist_ok=True)

def load_and_validate_data(csv_path: str) -> pd.DataFrame:
    """Loads and validates the water quality dataset."""
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Dataset not found at {csv_path}. Please run generate_dataset.py first.")
    
    print(f"Loading dataset from: {csv_path}")
    df = pd.read_csv(csv_path)
    
    # Check for missing values
    missing_counts = df.isnull().sum()
    if missing_counts.sum() > 0:
        print(f"Warning: Found missing values:\n{missing_counts[missing_counts > 0]}")
        print("Handling missing values by dropping affected rows...")
        df.dropna(inplace=True)
    else:
        print("Dataset validation passed: No missing values detected.")
        
    return df

def generate_evaluation_plots(y_true, y_pred, classes, model, feature_names):
    """Generates and saves diagnostic plots: confusion matrix and feature importance."""
    importances = model.feature_importances_
    indices = np.argsort(importances)[::-1]

    if plt is None:
        print("\nSkipping confusion matrix and feature importance plots (matplotlib not installed).")
        return [feature_names[i] for i in indices], importances[indices]

    # 1. Confusion Matrix
    cm = confusion_matrix(y_true, y_pred)
    fig, ax = plt.subplots(figsize=(7, 6))
    cax = ax.matshow(cm, cmap="Blues")
    fig.colorbar(cax)
    
    ticks = np.arange(len(classes))
    ax.set_xticks(ticks)
    ax.set_yticks(ticks)
    ax.set_xticklabels(classes, rotation=45, ha="left")
    ax.set_yticklabels(classes)
    
    for i in range(len(classes)):
        for j in range(len(classes)):
            ax.text(j, i, str(cm[i, j]), ha="center", va="center", 
                    color="white" if cm[i, j] > cm.max() / 2 else "black",
                    fontweight="bold")
                    
    ax.set_xlabel("Predicted Label", fontweight="bold")
    ax.set_ylabel("True Label", fontweight="bold")
    ax.set_title("Confusion Matrix", pad=20, fontsize=12, fontweight="bold")
    
    plt.tight_layout()
    cm_path = os.path.join(EVALUATION_DIR, "confusion_matrix.png")
    plt.savefig(cm_path, dpi=150)
    plt.close()
    print(f"Confusion matrix plot saved to: {cm_path}")

    # 2. Feature Importance
    plt.figure(figsize=(7, 5))
    plt.bar(range(len(feature_names)), importances[indices], color="#0e91eb", edgecolor="black", align="center", alpha=0.8)
    plt.xticks(range(len(feature_names)), [feature_names[i].upper() for i in indices], fontweight="bold")
    plt.title("Feature Importance Profile", fontsize=12, fontweight="bold")
    plt.ylabel("Relative Importance Value")
    plt.xlabel("Sensor Parameter")
    plt.grid(axis="y", linestyle="--", alpha=0.5)
    
    plt.tight_layout()
    fi_path = os.path.join(EVALUATION_DIR, "feature_importance.png")
    plt.savefig(fi_path, dpi=150)
    plt.close()
    print(f"Feature importance plot saved to: {fi_path}")
    
    return [feature_names[i] for i in indices], importances[indices]

def main():
    start_time = datetime.datetime.now()
    print("==================================================")
    print("PathoWatch AI Model Training Pipeline Initializing")
    print("==================================================")

    # 1. Load Data
    csv_path = os.path.join(DATASETS_DIR, "water_quality_dataset.csv")
    df = load_and_validate_data(csv_path)

    # Export dataset statistics
    stats_df = df.describe().transpose()
    stats_path = os.path.join(EVALUATION_DIR, "dataset_statistics.csv")
    stats_df.to_csv(stats_path)
    print(f"Dataset statistics exported to: {stats_path}")

    # 2. Encode Labels
    le = LabelEncoder()
    df["water_quality_encoded"] = le.fit_transform(df["water_quality"])
    classes = le.classes_

    # Save Label Encoder
    encoder_path = os.path.join(SAVED_MODELS_DIR, "label_encoder.joblib")
    joblib.dump(le, encoder_path)
    print(f"Label encoder serialized to: {encoder_path}")

    # 3. Train-Test Split (Stratified)
    feature_cols = ["ph", "tds", "temperature", "turbidity"]
    X = df[feature_cols]
    y = df["water_quality_encoded"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # 4. Train Model
    print("\nTraining RandomForestClassifier...")
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        random_state=42
    )
    model.fit(X_train, y_train)

    # 5. Evaluate accuracies
    train_preds = model.predict(X_train)
    test_preds = model.predict(X_test)

    train_acc = accuracy_score(y_train, train_preds)
    test_acc = accuracy_score(y_test, test_preds)

    print("\n==================================================")
    print("TRAINING PERFORMANCE RESULTS")
    print("==================================================")
    print(f"Training Accuracy: {train_acc * 100:.2f}%")
    print(f"Testing Accuracy:  {test_acc * 100:.2f}%")

    # Save accuracy metrics
    acc_path = os.path.join(EVALUATION_DIR, "accuracy.txt")
    with open(acc_path, "w") as f:
        f.write(f"Training Accuracy: {train_acc:.6f}\n")
        f.write(f"Testing Accuracy:  {test_acc:.6f}\n")
    print(f"Accuracy metrics saved to: {acc_path}")

    # 6. Detailed Classification Report
    target_names = [str(c) for c in classes]
    rep_text = classification_report(y_test, test_preds, target_names=target_names)
    print("\nClassification Report:\n", rep_text)
    
    rep_path = os.path.join(EVALUATION_DIR, "classification_report.txt")
    with open(rep_path, "w") as f:
        f.write(rep_text)
    print(f"Classification report text saved to: {rep_path}")

    # 7. Generate Plots & Get Important Features
    sorted_features, sorted_importances = generate_evaluation_plots(
        y_test, test_preds, target_names, model, feature_cols
    )

    print("\nTop Important Features:")
    for rank, (feat, imp) in enumerate(zip(sorted_features, sorted_importances), 1):
        print(f"{rank}. {feat.upper()} (Relative Importance: {imp * 100:.2f}%)")
    print("==================================================")

    # 8. Save Classifier Model
    model_path = os.path.join(SAVED_MODELS_DIR, "water_quality_model.joblib")
    joblib.dump(model, model_path)
    print(f"Classifier model serialized to: {model_path}")

    # 9. Create training log
    end_time = datetime.datetime.now()
    duration = end_time - start_time
    log_path = os.path.join(EVALUATION_DIR, "training_log.txt")
    with open(log_path, "w") as f:
        f.write("PathoWatch AI Model Training Log\n")
        f.write("===============================\n")
        f.write(f"Timestamp: {start_time.strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write(f"Duration: {duration.total_seconds():.2f} seconds\n")
        f.write(f"Training Samples: {len(X_train)}\n")
        f.write(f"Testing Samples:  {len(X_test)}\n")
        f.write(f"Model Configuration:\n")
        f.write(f"  - Algorithm: RandomForestClassifier\n")
        f.write(f"  - n_estimators: 200\n")
        f.write(f"  - max_depth: 10\n")
        f.write(f"  - random_state: 42\n")
        f.write(f"Results:\n")
        f.write(f"  - Train Accuracy: {train_acc * 100:.4f}%\n")
        f.write(f"  - Test Accuracy:  {test_acc * 100:.4f}%\n")
    print(f"Training log file saved to: {log_path}\n")

if __name__ == "__main__":
    main()
