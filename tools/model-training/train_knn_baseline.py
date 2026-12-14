"""Optional offline research baseline for PokéMotion EXP-18.
Never invoked at runtime by the game; exports safe numeric JSON (no pickle).
"""

import json
import sys
from pathlib import Path


def train_and_export(dataset_path: Path, output_path: Path, k: int = 3) -> None:
    data = json.loads(dataset_path.read_text(encoding="utf-8"))
    examples = data.get("examples", [])
    if len(examples) < 10:
        raise ValueError(f"Insufficient samples ({len(examples)}); minimum 10 required.")
    model_payload = {
        "schemaVersion": 1,
        "modelType": "knn-euclidean",
        "k": k,
        "featureDim": len(examples[0]["features"]),
        "examples": examples,
    }
    output_path.write_text(json.dumps(model_payload, indent=2), encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python train_knn_baseline.py <dataset.json> <model-out.json>")
        sys.exit(1)
    train_and_export(Path(sys.argv[1]), Path(sys.argv[2]))
