
from pathlib import Path

import duckdb

BRONZE_DIR = Path("data/bronze")

EXPECTED_TABLES = {
    "agency",
    "calendar",
    "calendar_dates",
    "feed_info",
    "routes",
    "shapes",
    "stop_times",
    "stops",
    "trips",
}


def validate_bronze() -> bool:
    print("CLOUDPULSE - BRONZE VALIDATION")
    print("=" * 55)

    if not BRONZE_DIR.exists():
        print(f"FAILED: Bronze directory not found: {BRONZE_DIR}")
        return False

    parquet_files = {
        file.stem: file
        for file in BRONZE_DIR.glob("*.parquet")
    }

    missing_tables = EXPECTED_TABLES - parquet_files.keys()

    if missing_tables:
        print("FAILED: Missing expected Bronze tables:")
        for table in sorted(missing_tables):
            print(f"  - {table}")

    connection = duckdb.connect(database=":memory:")

    try:
        total_rows = 0
        successful_tables = 0
        failed_tables = 0

        for table in sorted(EXPECTED_TABLES & parquet_files.keys()):
            file = parquet_files[table]

            try:
                row_count = connection.execute(
                    "SELECT COUNT(*) FROM read_parquet(?)",
                    [str(file)],
                ).fetchone()[0]

                schema = connection.execute(
                    "DESCRIBE SELECT * FROM read_parquet(?)",
                    [str(file)],
                ).fetchall()

                column_count = len(schema)

                print(f"\nTable: {table}")
                print(f"Rows: {row_count:,}")
                print(f"Columns: {column_count}")
                print(
                    "Data types:",
                    {column[1] for column in schema},
                )

                if row_count == 0 or column_count == 0:
                    print("FAILED: Empty table or missing columns")
                    failed_tables += 1
                else:
                    print("PASS: Table readable and populated")
                    successful_tables += 1

                total_rows += row_count

            except duckdb.Error as error:
                print(f"\nTable: {table}")
                print(f"FAILED: Could not read Parquet file: {error}")
                failed_tables += 1

        print("\n" + "=" * 55)
        print(f"Expected tables: {len(EXPECTED_TABLES)}")
        print(f"Successful tables: {successful_tables}")
        print(f"Failed tables: {failed_tables}")
        print(f"Missing tables: {len(missing_tables)}")
        print(f"Total rows: {total_rows:,}")

        success = (
            not missing_tables
            and failed_tables == 0
            and successful_tables == len(EXPECTED_TABLES)
        )

        if success:
            print("\nBRONZE VALIDATION PASSED")
        else:
            print("\nBRONZE VALIDATION FAILED")

        return success

    finally:
        connection.close()


if __name__ == "__main__":
    success = validate_bronze()

    if not success:
        raise SystemExit(1)
