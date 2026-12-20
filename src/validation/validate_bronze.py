from pathlib import Path

import duckdb

BRONZE_DIR = Path("data/bronze")


def validate_bronze() -> None:
    parquet_files = sorted(BRONZE_DIR.glob("*.parquet"))

    if not parquet_files:
        raise FileNotFoundError("No Parquet files found in data/bronze")

    connection = duckdb.connect(database=":memory:")

    try:
        print("CLOUDPULSE - BRONZE VALIDATION")
        print("=" * 55)

        total_rows = 0

        for file in parquet_files:
            row_count = connection.execute(
                "SELECT COUNT(*) FROM read_parquet(?)",
                [str(file)],
            ).fetchone()[0]

            schema = connection.execute(
                "DESCRIBE SELECT * FROM read_parquet(?)",
                [str(file)],
            ).fetchall()

            column_count = len(schema)
            total_rows += row_count

            print(f"\nTable: {file.stem}")
            print(f"Rows: {row_count:,}")
            print(f"Columns: {column_count}")
            print(
                "Data types:",
                {column[1] for column in schema},
            )

        print("\n" + "=" * 55)
        print(f"Total Parquet files: {len(parquet_files)}")
        print(f"Total rows: {total_rows:,}")
        print("BRONZE VALIDATION COMPLETE")

    finally:
        connection.close()


if __name__ == "__main__":
    validate_bronze()
