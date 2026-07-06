# PathoWatch AI - Machine Learning Pipeline

This module manages the datasets, model training, evaluation, and loading processes for predicting water safety index and classifying contamination risks based on pH, TDS, Temperature, and Turbidity.

## ML Directory Structure

```
ml/
├── README.md               # This file
├── requirements.txt        # ML packages (scikit-learn, pandas, numpy, joblib, etc.)
├── train.py                # Model training script entry point
├── predict.py              # Model inference / prediction module
│
├── datasets/               # Dataset storage
│   ├── raw/                # Clean, unmanipulated telemetry datasets
│   └── processed/          # Cleaned, normalized, and split datasets ready for ML
│
├── training/               # Python training scripts, hyperparameter configs
│
├── models/                 # Model definition classes and structures
│
├── notebooks/              # Jupyter notebooks for EDA and model prototyping
│
├── saved_models/           # Pickled/joblib model artifacts used by FastAPI
│
├── evaluation/             # Scripts for model performance reporting (ROC, Precision-Recall)
└── utils/                  # Data ingestion, preprocessing, and validation utils
```

## Running ML Pipelines

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Model Training
```bash
python train.py
```

This will read data from `datasets/processed/`, train scikit-learn models (e.g. Random Forest, Gradient Boosting), output metrics to `evaluation/`, and serialize the winning model into `saved_models/water_quality_model.joblib`.
