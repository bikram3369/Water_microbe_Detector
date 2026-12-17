#!/usr/bin/env python3
"""
PathoWatch AI - Water Quality Synthetic Dataset Generator
Generates realistic, balanced water quality telemetry data based on WHO and BIS guidelines.
Author: PathoWatch AI Data Science Team
"""

import os
import pandas as pd
import numpy as np
try:
    import matplotlib.pyplot as plt
except ImportError:
    plt = None

# Define directories
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASETS_DIR = os.path.join(BASE_DIR, "datasets")
EVALUATION_DIR = os.path.join(BASE_DIR, "evaluation")

# Ensure output directories exist
os.makedirs(DATASETS_DIR, exist_ok=True)
os.makedirs(EVALUATION_DIR, exist_ok=True)

# Set random seed for reproducibility
np.random.seed(42)

def generate_excellent(n_samples: int) -> pd.DataFrame:
    """Generates excellent quality water samples (pH: 6.8-7.5, TDS: 50-150, Temp: 18-25, Turbidity: 0-2)."""
    ph = np.random.uniform(6.80, 7.50, n_samples)
    tds = np.random.uniform(50.0, 150.0, n_samples)
    temperature = np.random.uniform(18.0, 25.0, n_samples)
    turbidity = np.random.uniform(0.00, 2.00, n_samples)
    
    return pd.DataFrame({
        "ph": np.round(ph, 2),
        "tds": np.round(tds, 1),
        "temperature": np.round(temperature, 1),
        "turbidity": np.round(turbidity, 2),
        "water_quality": ["Excellent"] * n_samples
    })

def generate_good(n_samples: int) -> pd.DataFrame:
    """Generates good quality water samples (pH: 6.5-8.0, TDS: 150-300, Temp: 25-30, Turbidity: 2-5)."""
    ph = np.random.uniform(6.50, 8.00, n_samples)
    tds = np.random.uniform(150.0, 300.0, n_samples)
    temperature = np.random.uniform(25.0, 30.0, n_samples)
    turbidity = np.random.uniform(2.00, 5.00, n_samples)
    
    return pd.DataFrame({
        "ph": np.round(ph, 2),
        "tds": np.round(tds, 1),
        "temperature": np.round(temperature, 1),
        "turbidity": np.round(turbidity, 2),
        "water_quality": ["Good"] * n_samples
    })

def generate_moderate(n_samples: int) -> pd.DataFrame:
    """Generates moderate quality water samples (pH: 6.2-8.3, TDS: 300-500, Temp: 30-34, Turbidity: 5-10)."""
    ph = np.random.uniform(6.20, 8.30, n_samples)
    tds = np.random.uniform(300.0, 500.0, n_samples)
    temperature = np.random.uniform(30.0, 34.0, n_samples)
    turbidity = np.random.uniform(5.00, 10.00, n_samples)
    
    return pd.DataFrame({
        "ph": np.round(ph, 2),
        "tds": np.round(tds, 1),
        "temperature": np.round(temperature, 1),
        "turbidity": np.round(turbidity, 2),
        "water_quality": ["Moderate"] * n_samples
    })

def generate_poor(n_samples: int) -> pd.DataFrame:
    """Generates poor quality water samples (pH: 5.8-8.8, TDS: 500-700, Temp: 34-38, Turbidity: 10-25)."""
    ph = np.random.uniform(5.80, 8.80, n_samples)
    tds = np.random.uniform(500.0, 700.0, n_samples)
    temperature = np.random.uniform(34.0, 38.0, n_samples)
    turbidity = np.random.uniform(10.00, 25.00, n_samples)
    
    return pd.DataFrame({
        "ph": np.round(ph, 2),
        "tds": np.round(tds, 1),
        "temperature": np.round(temperature, 1),
        "turbidity": np.round(turbidity, 2),
        "water_quality": ["Poor"] * n_samples
    })

def generate_dangerous(n_samples: int) -> pd.DataFrame:
    """Generates dangerous water samples (pH: <5.8 or >8.8, TDS: 700-1200, Temp: 38-45, Turbidity: 25-80)."""
    # pH is split: half acidic (<5.8), half alkaline (>8.8)
    half_samples = n_samples // 2
    acidic_ph = np.random.uniform(3.50, 5.79, half_samples)
    alkaline_ph = np.random.uniform(8.81, 11.50, n_samples - half_samples)
    ph = np.concatenate([acidic_ph, alkaline_ph])
    
    tds = np.random.uniform(700.0, 1200.0, n_samples)
    temperature = np.random.uniform(38.0, 45.0, n_samples)
    turbidity = np.random.uniform(25.00, 80.00, n_samples)
    
    return pd.DataFrame({
        "ph": np.round(ph, 2),
        "tds": np.round(tds, 1),
        "temperature": np.round(temperature, 1),
        "turbidity": np.round(turbidity, 2),
        "water_quality": ["Dangerous"] * n_samples
    })

def main():
    print("Generating synthetic water quality dataset...")
    samples_per_class = 10000
    
    # Generate datasets by class
    df_excellent = generate_excellent(samples_per_class)
    df_good = generate_good(samples_per_class)
    df_moderate = generate_moderate(samples_per_class)
    df_poor = generate_poor(samples_per_class)
    df_dangerous = generate_dangerous(samples_per_class)
    
    # Concatenate all classes
    df = pd.concat([df_excellent, df_good, df_moderate, df_poor, df_dangerous], ignore_index=True)
    
    # Shuffle rows to avoid clustered categories
    df = df.sample(frac=1.0, random_state=42).reset_index(drop=True)
    
    # Save to CSV
    csv_path = os.path.join(DATASETS_DIR, "water_quality_dataset.csv")
    df.to_csv(csv_path, index=False)
    print(f"Dataset successfully saved to: {csv_path}\n")
    
    # Display statistics
    print("==================================================")
    print("DATASET METRICS & SUMMARY")
    print("==================================================")
    print(f"Total samples: {len(df)}")
    print("\nClass distribution:")
    print(df["water_quality"].value_counts().to_string())
    
    print("\nParameter Averages:")
    print(f"Average pH:          {df['ph'].mean():.4f}")
    print(f"Average TDS (ppm):   {df['tds'].mean():.4f}")
    print(f"Average Temp (°C):   {df['temperature'].mean():.4f}")
    print(f"Average Turbidity:   {df['turbidity'].mean():.4f}")
    print("==================================================")

    if plt is None:
        print("\nSkipping histogram and correlation plots (matplotlib not installed).")
        return

    # 1. Generate Histograms for Features
    print("\nGenerating feature distribution histograms...")
    fig, axes = plt.subplots(2, 2, figsize=(12, 10))
    features = ["ph", "tds", "temperature", "turbidity"]
    colors = ["#14b8a6", "#0e91eb", "#f59e0b", "#f43f5e"]
    x_labels = ["pH Value", "Total Dissolved Solids (ppm)", "Temperature (°C)", "Turbidity (NTU)"]

    for idx, feature in enumerate(features):
        ax = axes[idx // 2, idx % 2]
        ax.hist(df[feature], bins=30, color=colors[idx], edgecolor="black", alpha=0.7)
        ax.set_title(f"Distribution of {feature.upper()}", fontsize=12, fontweight="bold")
        ax.set_xlabel(x_labels[idx])
        ax.set_ylabel("Frequency")
        ax.grid(axis="y", linestyle="--", alpha=0.7)

    plt.tight_layout()
    hist_plot_path = os.path.join(EVALUATION_DIR, "feature_distributions.png")
    plt.savefig(hist_plot_path, dpi=150)
    plt.close()
    print(f"Histograms saved to: {hist_plot_path}")

    # 2. Generate Correlation Matrix
    print("Generating correlation matrix heatmap...")
    # Calculate numeric correlation only
    corr_df = df[features].corr()
    
    fig, ax = plt.subplots(figsize=(6, 5))
    cax = ax.matshow(corr_df, cmap="coolwarm", vmin=-1, vmax=1)
    fig.colorbar(cax)
    
    # Set tick labels
    ticks = np.arange(len(features))
    ax.set_xticks(ticks)
    ax.set_yticks(ticks)
    ax.set_xticklabels([f.upper() for f in features])
    ax.set_yticklabels([f.upper() for f in features])
    
    # Annotate values
    for i in range(len(features)):
        for j in range(len(features)):
            ax.text(j, i, f"{corr_df.iloc[i, j]:.2f}", 
                    ha="center", va="center", 
                    color="white" if abs(corr_df.iloc[i, j]) > 0.5 else "black",
                    fontweight="bold")
                    
    ax.set_title("Feature Correlation Matrix", pad=20, fontsize=12, fontweight="bold")
    
    plt.tight_layout()
    corr_plot_path = os.path.join(EVALUATION_DIR, "correlation_matrix.png")
    plt.savefig(corr_plot_path, dpi=150)
    plt.close()
    print(f"Correlation matrix saved to: {corr_plot_path}")

if __name__ == "__main__":
    main()
