#!/usr/bin/env python3
import argparse
import asyncio
import csv
import hashlib
import logging
import math
import sys
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List

BACKEND_DIR = Path(__file__).resolve().parents[1]
ROOT_DIR = BACKEND_DIR.parent
sys.path.insert(0, str(BACKEND_DIR))
from app.services.database.mongodb.connection import MongoDBProvider

DEFAULT_CSV_PATH = ROOT_DIR / "ml" / "datasets" / "water_quality_dataset.csv"
REQUIRED_COLUMNS = {"ph", "tds", "temperature", "turbidity", "water_quality"}
EXPECTED_CLASSES = {"Excellent", "Good", "Moderate", "Poor", "Dangerous"}
EXPECTED_ROWS_PER_CLASS = 10_000
IMPORT_BATCH_SIZE = 1_000
logger = logging.getLogger("demo-data-import")


def load_and_validate(csv_path: Path, import_batch_id: str) -> List[Dict[str, object]]:
    documents: List[Dict[str, object]] = []
    labels: Counter[str] = Counter()
    demo_start = datetime(2024, 1, 1, tzinfo=timezone.utc)
    created_at = datetime.now(timezone.utc)

    with csv_path.open("r", newline="", encoding="utf-8") as csv_file:
        reader = csv.DictReader(csv_file)
        if reader.fieldnames is None or not REQUIRED_COLUMNS.issubset(reader.fieldnames):
            raise ValueError(f"Dataset must contain columns: {', '.join(sorted(REQUIRED_COLUMNS))}.")

        for row_number, row in enumerate(reader, start=1):
            try:
                ph = float(row["ph"])
                tds = float(row["tds"])
                temperature = float(row["temperature"])
                turbidity = float(row["turbidity"])
            except (TypeError, ValueError) as exc:
                raise ValueError(f"Invalid numeric value in CSV row {row_number + 1}.") from exc

            if not all(math.isfinite(value) for value in (ph, tds, temperature, turbidity)):
                raise ValueError(f"Non-finite sensor value in CSV row {row_number + 1}.")

            quality = row["water_quality"]
            if quality not in EXPECTED_CLASSES:
                raise ValueError(f"Unknown water_quality label {quality!r} in CSV row {row_number + 1}.")
            labels[quality] += 1

            source_row_id = f"water_quality_dataset:{row_number}"
            documents.append({
                "sourceRowId": source_row_id,
                "sensor_id": "synthetic-demo-001",
                "ph": ph,
                "tds": tds,
                "temperature": temperature,
                "turbidity": turbidity,
                "water_quality": quality,
                "timestamp": demo_start + timedelta(minutes=row_number),
                "isSynthetic": True,
                "source": "synthetic_demo",
                "importBatchId": import_batch_id,
                "createdAt": created_at,
            })

    if len(documents) != 50_000:
        raise ValueError(f"Expected 50,000 dataset rows; found {len(documents)}.")
    if set(labels) != EXPECTED_CLASSES or any(
        labels[label] != EXPECTED_ROWS_PER_CLASS for label in EXPECTED_CLASSES
    ):
        raise ValueError(f"Dataset class balance is invalid: {dict(labels)}.")
    return documents


async def import_documents(csv_path: Path, batch_size: int = IMPORT_BATCH_SIZE) -> Dict[str, int]:
    if not csv_path.is_file():
        raise FileNotFoundError(f"Dataset CSV not found: {csv_path}")
    if batch_size < 1:
        raise ValueError("Batch size must be greater than zero.")

    dataset_hash = hashlib.sha256(csv_path.read_bytes()).hexdigest()
    documents = load_and_validate(csv_path, f"sha256:{dataset_hash}")
    database = MongoDBProvider()
    try:
        await database.connect()
        for offset in range(0, len(documents), batch_size):
            await database.bulk_upsert(
                "synthetic_demo",
                documents[offset:offset + batch_size],
                key="sourceRowId",
            )
        total = await database.count_documents("synthetic_demo", {"isSynthetic": True})
        counts = {
            label: await database.count_documents(
                "synthetic_demo",
                {"isSynthetic": True, "water_quality": label},
            )
            for label in sorted(EXPECTED_CLASSES)
        }
        if total != 50_000 or any(count != EXPECTED_ROWS_PER_CLASS for count in counts.values()):
            raise RuntimeError(f"Imported demo dataset verification failed: total={total}, classes={counts}")
        return {"total": total, **counts}
    finally:
        await database.disconnect()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Idempotently import the existing synthetic water-quality CSV.")
    parser.add_argument("--csv", type=Path, default=DEFAULT_CSV_PATH, help="Path to the existing dataset CSV.")
    parser.add_argument("--batch-size", type=int, default=IMPORT_BATCH_SIZE)
    return parser.parse_args()


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    args = parse_args()
    counts = asyncio.run(import_documents(args.csv, args.batch_size))
    for label, count in counts.items():
        logger.info("%s: %s", label, count)
    logger.info("Verified %s synthetic demo records in MongoDB.", counts["total"])


if __name__ == "__main__":
    main()
