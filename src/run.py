from pathlib import Path
from src import __config__ as cfg


_model_path = Path(cfg.__path__) / "models" / "random-forest-plus-encoder.pkl"


def predict(df) -> dict[str, int | str]:
    missing = [col for col in cfg._features if col not in df.columns]
    if missing: raise ValueError(f"Missing features: {missing}")

    X = df[cfg._features]

    import pickle
    with open(_model_path, "rb") as f: pipeline = pickle.load(f)

    y_pred = pipeline.predict(X)

    if hasattr(pipeline, "predict_proba"):
        probabilities = pipeline.predict_proba(X)
        c = probabilities.max() * 100
        confidence = f"{c:.0f}%"
    else:
        confidence = None

    return {"target_prediction": int(y_pred[0]), "confidence": confidence}
