"""Fits the screening model and writes src/lib/model.json.

Two inputs only: the logs of the budget (crore) and the timeline (months).
Adding the words of the description or the project type did not improve
cross-validated accuracy, so they are left out.

    pip install pandas scikit-learn
    python model/train.py
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import LeaveOneOut, RepeatedStratifiedKFold, cross_val_predict, cross_val_score

root = Path(__file__).resolve().parents[1]
d = pd.read_csv(root / "model/data.csv")
budget = d.text.str.extract(r"Budget[^\d]*(\d+)")[0].astype(float)
months = d.text.str.extract(r"Timeline[^\d]*(\d+)")[0].astype(float)
X, y = np.c_[np.log(budget), np.log(months)], (d.label == "risky").astype(int)

model = LogisticRegression(C=10)
scores = cross_val_score(model, X, y, cv=RepeatedStratifiedKFold(n_splits=5, n_repeats=20, random_state=0))
(tn, fp), (fn, tp) = confusion_matrix(y, cross_val_predict(model, X, y, cv=LeaveOneOut())).tolist()
model.fit(X, y)

out = {
    "intercept": round(float(model.intercept_[0]), 4),
    "logBudget": round(float(model.coef_[0][0]), 4),
    "logMonths": round(float(model.coef_[0][1]), 4),
    "range": {"budget": [budget.min(), budget.max()], "months": [months.min(), months.max()]},
    "evaluation": {
        "examples": len(d), "accuracy": round(float(scores.mean()), 3), "spread": round(float(scores.std()), 3),
        "alwaysFeasible": round(float((y == 0).mean()), 3), "riskyCaught": [tp, tp + fn], "feasiblePassed": [tn, tn + fp],
    },
    "examples": [
        {"name": t.split(". ")[0].rstrip("."), "budget": b, "months": m, "risky": bool(r)}
        for t, b, m, r in zip(d.text, budget, months, y)
    ],
}
(root / "src/lib/model.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print({k: v for k, v in out.items() if k != "examples"})
