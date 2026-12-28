
from pathlib import Path

import duckdb

BRONZE_DIR = Path("data/bronze")
SILVER_DIR = Path("data/silver")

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

EXPECTED_TYPES = {
    "calendar": {
        "monday": "BOOLEAN",
        "tuesday": "BOOLEAN",
        "start_date": "DATE",
        "end_date": "DATE",
    },
    "calendar_dates": {
        "date": "DATE",
        "exception_type": "INTEGER",
    },
    "feed_info": {
        "feed_start_date": "DATE",
        "feed_end_date": "DATE",
    },
    "routes": {
        "route_type": "INTEGER",
    },
    "shapes": {
        "shape_pt_lat": "DOUBLE",
        "shape_pt_lon": "DOUBLE",
        "shape_pt_sequence": "BIGINT",
    },
    "stop_times": {
        "stop_sequence": "BIGINT",
        "pickup_type": "INTEGER",
        "drop_off_type": "INTEGER",
        "timepoint": "INTEGER",
        "arrival_seconds": "BIGINT",
        "departure_seconds": "BIGINT",
    },
    "stops": {
        "stop_lat": "DOUBLE",
        "stop_lon": "DOUBLE",
        "location_type": "INTEGER",
    },
    "trips": {
        "direction_id": "INTEGER",
    },
}


def validate_silver() -> bool:
    print("CLOUDPULSE - SILVER VALIDATION")
    print("=" * 60)

    if not BRONZE_DIR.exists():
        print(f"FAILED: Bronze directory not found: {BRONZE_DIR}")
        return False

    if not SILVER_DIR.exists():
        print(f"FAILED: Silver directory not found: {SILVER_DIR}")
        return False

    bronze_files = {
        file.stem: file
        for file in BRONZE_DIR.glob("*.parquet")
    }

    silver_files = {
        file.stem: file
        for file in SILVER_DIR.glob("*.parquet")
    }

    failures = 0
    total_rows = 0

    missing_bronze = EXPECTED_TABLES - bronze_files.keys()
    missing_silver = EXPECTED_TABLES - silver_files.keys()

    if missing_bronze:
        print(f"Missing Bronze tables: {sorted(missing_bronze)}")
        failures += len(missing_bronze)

    if missing_silver:
        print(f"Missing Silver tables: {sorted(missing_silver)}")
        failures += len(missing_silver)

    connection = duckdb.connect(database=":memory:")

    try:
        for table_name in sorted(EXPECTED_TABLES & bronze_files.keys() & silver_files.keys()):
            bronze_file = bronze_files[table_name]
            silver_file = silver_files[table_name]

            print(f"\nTable: {table_name}")

            try:
                bronze_count = connection.execute(
                    "SELECT COUNT(*) FROM read_parquet(?)",
                    [str(bronze_file)],
                ).fetchone()[0]

                silver_count = connection.execute(
                    "SELECT COUNT(*) FROM read_parquet(?)",
                    [str(silver_file)],
                ).fetchone()[0]

                total_rows += silver_count

                if bronze_count == silver_count:
                    print(f"PASS: Row count = {silver_count:,}")
                else:
                    print(
                        f"FAIL: Bronze = {bronze_count:,}, "
                        f"Silver = {silver_count:,}"
                    )
                    failures += 1

                schema = connection.execute(
                    "DESCRIBE SELECT * FROM read_parquet(?)",
                    [str(silver_file)],
                ).fetchall()

                actual_types = {
                    column[0]: column[1]
                    for column in schema
                }

                for column, expected_type in EXPECTED_TYPES.get(table_name, {}).items():
                    actual_type = actual_types.get(column)

                    if actual_type == expected_type:
                        print(f"PASS: {column} is {expected_type}")
                    else:
                        print(
                            f"FAIL: {column} expected {expected_type}, "
                            f"got {actual_type}"
                        )
                        failures += 1

            except duckdb.Error as error:
                print(f"FAIL: Could not validate table: {error}")
                failures += 1

        print("\n" + "=" * 60)
        print(f"Expected tables: {len(EXPECTED_TABLES)}")
        print(f"Total Silver rows: {total_rows:,}")
        print(f"Validation failures: {failures}")

        success = failures == 0

        if success:
            print("SILVER VALIDATION PASSED")
        else:
            print("SILVER VALIDATION FAILED")

        return success

    finally:
        connection.close()


if __name__ == "__main__":
    success = validate_silver()

    if not success:
        raise SystemExit(1)
