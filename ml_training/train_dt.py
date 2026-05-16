import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
    roc_auc_score
)
import matplotlib.pyplot as plt
import seaborn as sns
import json
import joblib
import os

BASE_DIR = os.path.dirname(__file__)
csv_path = os.path.join(
    BASE_DIR,
    "phishing.csv"
)

df = pd.read_csv(csv_path)
print(df.head())
print(df.shape)
print(df.columns)

if "Index" in df.columns:
    df = df.drop("Index", axis=1)

X = df.drop("class", axis=1)
y = df["class"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

dt_model = DecisionTreeClassifier(
    max_depth=10,
    random_state=42
)
dt_model.fit(X_train, y_train)

y_pred = dt_model.predict(X_test)
y_prob = dt_model.predict_proba(X_test)[:, 1]

accuracy = accuracy_score(y_test, y_pred)
precision = precision_score(y_test, y_pred)
recall = recall_score(y_test, y_pred)
f1 = f1_score(y_test, y_pred)
roc_auc = roc_auc_score(y_test, y_prob)

print("Accuracy:", accuracy)
print("Precision:", precision)
print("Recall:", recall)
print("F1 Score:", f1)
print(f"ROC-AUC  : {roc_auc_score(y_test, y_prob):.4f}")

print(classification_report(
    y_test,
    y_pred,
    target_names=["Phishing", "Legitimate"]
))

os.makedirs("models", exist_ok=True)

joblib.dump(
    dt_model,
    "models/decision_tree.pkl"
)
print("Model Saved!")

importance = dt_model.feature_importances_
feature_weights = {}
for feature, value in zip(X.columns, importance):
    feature_weights[feature] = float(value)

os.makedirs("exported", exist_ok=True)

with open("exported/dt_weights.json", "w") as f:
    json.dump(feature_weights, f, indent=4)

print("Weights Exported!")

os.makedirs("metrics", exist_ok=True)

metrics = {

    "algorithm": "Decision Tree",

    "accuracy": round(float(accuracy), 4),
    "precision": round(float(precision), 4),
    "recall": round(float(recall), 4),
    "f1_score": round(float(f1), 4),
    "roc_auc": round(float(roc_auc), 4),
    "confusion_matrix":
        confusion_matrix(
            y_test,
            y_pred
        ).tolist()
}

with open(
    "metrics/decision_tree_metrics.json",
    "w"
) as f:

    json.dump(
        metrics,
        f,
        indent=4
    )

print("Metrics Exported!")