
from pathlib import Path

import duckdb

GOLD_DIR = Path("data/gold")


def validate_gold() -> bool:
    print("CLOUDPULSE - GOLD VALIDATION")
    print("=" * 55)

    if not GOLD_DIR.exists():
        print(f"FAIL: Gold directory not found: {GOLD_DIR}")
        return False

    connection = duckdb.connect(database=":memory:")

    try:
        checks = [
            ("route_summary", "route_id"),
            ("stop_summary", "stop_id"),
        ]

        failures = 0

        for table_name, key_column in checks:
            file = GOLD_DIR / f"{table_name}.parquet"

            if not file.exists():
                print(f"FAIL: Missing {table_name}")
                failures += 1
                continue

            row_count, null_keys, duplicate_keys = connection.execute(
                f"""
                SELECT
                    COUNT(*),
                    COUNT(*) FILTER (
                        WHERE {key_column} IS NULL
                    ),
                    COUNT(*) - COUNT(DISTINCT {key_column})
                FROM read_parquet(?)
                """,
                [str(file)],
            ).fetchone()

            print(f"\nTable: {table_name}")
            print(f"Rows: {row_count:,}")
            print(f"Missing keys: {null_keys:,}")
            print(f"Duplicate keys: {duplicate_keys:,}")

            if null_keys == 0 and duplicate_keys == 0:
                print("PASS: Unique, non-null primary key")
            else:
                print("FAIL: Primary key validation")
                failures += 1

        print("\n" + "=" * 55)
        print(f"Validation failures: {failures}")

        if failures == 0:
            print("GOLD VALIDATION PASSED")
            return True

        print("GOLD VALIDATION FAILED")
        return False

    finally:
        connection.close()


if __name__ == "__main__":
    success = validate_gold()

    if not success:
        raise SystemExit(1)
